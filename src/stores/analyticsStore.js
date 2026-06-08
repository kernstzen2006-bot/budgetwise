// ============================================================
// BudgetWise SA — Analytics Store (Zustand)
// ============================================================
import { create } from 'zustand';
import useTransactionStore from './transactionStore';
import useBudgetStore from './budgetStore';
import useSavingsStore from './savingsStore';
import useAuthStore from './authStore';

const useAnalyticsStore = create((set, get) => ({
  
  // ============================================================
  // CALCULATE FINANCIAL HEALTH SCORE
  // ============================================================
  calculateHealthScore: () => {
    const { profile } = useAuthStore.getState();
    const { transactions } = useTransactionStore.getState();
    const { budgets } = useBudgetStore.getState();
    const { goals } = useSavingsStore.getState();

    let score = 0;
    const maxScore = 100;
    const feedback = [];

    // 1. Profile Setup (10 points)
    if (profile?.onboarding_completed) {
      score += 10;
    } else {
      feedback.push("Complete your profile setup for +10 points.");
    }

    // 2. Budget Setup (20 points)
    if (budgets.length > 0) {
      score += 20;
    } else {
      feedback.push("Set up a monthly budget to track your spending (+20 points).");
    }

    // 3. Savings Goals (20 points)
    if (goals.length > 0) {
      score += 10;
      const activeGoals = goals.filter(g => parseFloat(g.current_amount) > 0);
      if (activeGoals.length > 0) {
        score += 10;
      } else {
        feedback.push("Deposit money into your savings goals (+10 points).");
      }
    } else {
      feedback.push("Create your first savings goal (+20 points).");
    }

    // 4. Spending Behavior (50 points)
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const monthTransactions = transactions.filter(t => new Date(t.date) >= monthStart);
    const income = monthTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const expenses = monthTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const expectedIncome = income > 0 ? income : (profile?.monthly_income || 1); // avoid div by 0

    const spendingRatio = expenses / expectedIncome;

    if (expenses === 0 && income === 0) {
       // Neutral if no activity yet
       score += 25;
       feedback.push("Log your first income and expense this month to improve your score.");
    } else if (spendingRatio <= 0.5) {
      score += 50; // Excellent, saving 50%+
    } else if (spendingRatio <= 0.8) {
      score += 40; // Good, following 50/30/20 loosely
    } else if (spendingRatio <= 0.95) {
      score += 20; // Cutting it close
      feedback.push("You're spending close to your income limit. Try to reduce non-essential expenses.");
    } else if (spendingRatio <= 1) {
      score += 10; // Living paycheck to paycheck
      feedback.push("You are spending almost exactly what you earn. Build a buffer!");
    } else {
      score += 0; // Overspending
      feedback.push("You are spending more than you earn! Review your budget immediately.");
    }

    return {
      score,
      maxScore,
      grade: score >= 85 ? 'A' : score >= 70 ? 'B' : score >= 50 ? 'C' : 'D',
      feedback
    };
  },

  // ============================================================
  // GENERATE SMART INSIGHTS
  // ============================================================
  generateInsights: () => {
    const { profile } = useAuthStore.getState();
    const { transactions } = useTransactionStore.getState();
    const { budgets } = useBudgetStore.getState();
    
    const insights = [];
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const monthExpenses = transactions.filter(t => t.type === 'expense' && new Date(t.date) >= monthStart);
    
    if (monthExpenses.length === 0) {
       return [{ type: 'info', text: "Start logging your expenses to get personalized insights." }];
    }

    // 1. Identify highest spending category
    const categorySpending = {};
    monthExpenses.forEach(t => {
      categorySpending[t.category] = (categorySpending[t.category] || 0) + parseFloat(t.amount);
    });

    const highestCategory = Object.keys(categorySpending).reduce((a, b) => categorySpending[a] > categorySpending[b] ? a : b, null);
    
    if (highestCategory) {
       insights.push({
          type: 'warning',
          text: `You've spent the most on ${highestCategory} this month (R${categorySpending[highestCategory].toFixed(2)}).`
       });
    }

    // 2. Budget Warnings
    budgets.forEach(b => {
       const spent = categorySpending[b.category] || 0;
       const limit = parseFloat(b.budget_amount);
       if (limit > 0) {
          const ratio = spent / limit;
          if (ratio > 1) {
             insights.push({
                type: 'danger',
                text: `You are over budget for ${b.category} by R${(spent - limit).toFixed(2)}!`
             });
          } else if (ratio > 0.8) {
             insights.push({
                type: 'warning',
                text: `You've used ${Math.round(ratio * 100)}% of your ${b.category} budget.`
             });
          }
       }
    });

    // 3. Personality-based insight
    if (profile?.savings_personality === 'spender') {
       insights.push({
          type: 'info',
          text: "As an 'Impulse Spender', try using the 24-Hour Wishlist for your next non-essential purchase."
       });
    } else if (profile?.savings_personality === 'avoider') {
       insights.push({
          type: 'success',
          text: "You checked your budget today! That's a huge win for an 'Avoider'. Keep it up."
       });
    }

    return insights;
  },

  // ============================================================
  // CHART DATA FORMATTING (Recharts)
  // ============================================================
  getMonthlySpendingData: () => {
    const { transactions } = useTransactionStore.getState();
    const now = new Date();
    
    // Last 6 months
    const data = [];
    for (let i = 5; i >= 0; i--) {
       const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
       const monthStr = d.toLocaleString('default', { month: 'short' });
       
       const nextMonth = new Date(d.getFullYear(), d.getMonth() + 1, 1);
       
       const monthTxs = transactions.filter(t => {
          const txDate = new Date(t.date);
          return txDate >= d && txDate < nextMonth;
       });

       const income = monthTxs.filter(t => t.type === 'income').reduce((sum, t) => sum + parseFloat(t.amount), 0);
       const expenses = monthTxs.filter(t => t.type === 'expense').reduce((sum, t) => sum + parseFloat(t.amount), 0);

       data.push({
          name: monthStr,
          Income: income,
          Expenses: expenses
       });
    }
    return data;
  },

  getCategoryPieData: () => {
     const { transactions } = useTransactionStore.getState();
     const now = new Date();
     const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
     
     const monthExpenses = transactions.filter(t => t.type === 'expense' && new Date(t.date) >= monthStart);
     
     const categoryMap = {};
     monthExpenses.forEach(t => {
        categoryMap[t.category] = (categoryMap[t.category] || 0) + parseFloat(t.amount);
     });

     // Standard colors based on our theme constants if needed, or generated
     const colors = ['#00E676', '#40C4FF', '#FFB74D', '#FF5252', '#9C27B0', '#E91E63'];
     
     return Object.entries(categoryMap)
        .map(([name, value], index) => ({
           name,
           value,
           color: colors[index % colors.length]
        }))
        .sort((a, b) => b.value - a.value); // Sort largest first
  }
}));

export default useAnalyticsStore;
