import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import useAuthStore from './authStore';
import useTransactionStore from './transactionStore';
import useBudgetStore from './budgetStore';
import { ALL_CATEGORIES } from '../lib/constants';

const calculateGrade = (percentSpent) => {
  if (percentSpent <= 80) return { grade: 'A', points: 4.0, feedback: 'Excellent control — well done!' };
  if (percentSpent <= 95) return { grade: 'B', points: 3.0, feedback: 'Good discipline this month.' };
  if (percentSpent <= 105) return { grade: 'C', points: 2.0, feedback: 'On the edge — watch this category.' };
  if (percentSpent <= 120) return { grade: 'D', points: 1.0, feedback: 'Overspent — needs attention next month.' };
  return { grade: 'F', points: 0.0, feedback: 'Significantly over budget.' };
};

const getOverallGradeLetter = (gpa) => {
  if (gpa >= 3.7) return 'A+';
  if (gpa >= 3.3) return 'A';
  if (gpa >= 3.0) return 'B+';
  if (gpa >= 2.7) return 'B';
  if (gpa >= 2.3) return 'C+';
  if (gpa >= 2.0) return 'C';
  if (gpa >= 1.5) return 'D';
  return 'F';
};

const useReportCardStore = create((set, get) => ({
  reportCards: [],
  currentReport: null,
  loading: false,

  fetchReportCards: async () => {
    const { profile } = useAuthStore.getState();
    if (!profile) return;

    set({ loading: true });
    const { data, error } = await supabase
      .from('monthly_report_cards')
      .select('*')
      .eq('user_id', profile.id)
      .order('year', { ascending: false })
      .order('month', { ascending: false });

    if (!error && data) {
      set({ reportCards: data });
    }
    set({ loading: false });
  },

  generateReportCard: async (month, year, save = false) => {
    // Generate a report for the specified month/year dynamically
    const { profile } = useAuthStore.getState();
    if (!profile) return null;

    set({ loading: true });

    // Format for budget: 'YYYY-MM'
    const monthStr = `${year}-${String(month).padStart(2, '0')}`;
    
    // We can't rely completely on store getters because they might not be filtered by this specific month,
    // but we can compute it from transactions and budgets
    const { transactions } = useTransactionStore.getState();
    const { budgets } = useBudgetStore.getState();

    const monthBudgets = budgets.filter(b => b.month === monthStr);
    
    // If no budgets exist for this month, we can't grade properly
    if (monthBudgets.length === 0) {
      set({ currentReport: null, loading: false });
      return null;
    }

    const monthTransactions = transactions.filter(t => {
      const d = new Date(t.date);
      // JS Date getMonth is 0-indexed, our month param is 1-indexed
      return d.getFullYear() === year && (d.getMonth() + 1) === month && t.type === 'expense';
    });

    const categoryGrades = {};
    let totalPoints = 0;
    let gradedCategoriesCount = 0;

    monthBudgets.forEach(b => {
      const categorySpent = monthTransactions
        .filter(t => t.category === b.category)
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const budgetAmount = Number(b.budget_amount);
      
      let percentSpent = 0;
      if (budgetAmount > 0) {
        percentSpent = (categorySpent / budgetAmount) * 100;
      } else if (categorySpent > 0) {
        percentSpent = 200; // F
      }

      const { grade, points, feedback } = calculateGrade(percentSpent);

      // Find category name
      const catDef = ALL_CATEGORIES.find(c => c.id === b.category);
      const catName = catDef ? catDef.label : b.category;

      categoryGrades[b.category] = {
        name: catName,
        budget: budgetAmount,
        spent: categorySpent,
        percent: Math.round(percentSpent),
        grade,
        feedback
      };

      totalPoints += points;
      gradedCategoriesCount++;
    });

    const gpa = gradedCategoriesCount > 0 ? (totalPoints / gradedCategoriesCount) : 0;
    const overallGrade = getOverallGradeLetter(gpa);

    const report = {
      user_id: profile.id,
      month,
      year,
      overall_grade: overallGrade,
      category_grades: categoryGrades,
      gpa: gpa.toFixed(2)
    };

    set({ currentReport: report, loading: false });

    // Optionally save to DB (e.g. if requested at the end of the month)
    if (save) {
      const { data, error } = await supabase
        .from('monthly_report_cards')
        .upsert(
          { 
             user_id: profile.id, 
             month, 
             year, 
             overall_grade: overallGrade, 
             category_grades: categoryGrades 
          }, 
          { onConflict: 'user_id, month, year' }
        )
        .select()
        .single();
        
      if (!error && data) {
         set(state => ({
            reportCards: [data, ...state.reportCards.filter(r => r.id !== data.id)]
         }));
      }
    }

    return report;
  }
}));

export default useReportCardStore;
