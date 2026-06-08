import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronRight, TrendingUp, TrendingDown, Target, Wallet, Calendar } from 'lucide-react';
import { getDaysUntilPayday, formatCurrency, formatTransactionDate } from '../lib/formatters';
import { getCategoryById } from '../lib/constants';
import useAuthStore from '../stores/authStore';
import useTransactionStore from '../stores/transactionStore';
import useBudgetStore from '../stores/budgetStore';
import useGamificationStore from '../stores/gamificationStore';
import '../components/layout/Layout.css';
import TransactionModal from '../components/transactions/TransactionModal';
import LevelBadge from '../components/gamification/LevelBadge';
import WeeklyChallenges from '../components/gamification/WeeklyChallenges';
import NoSpendWidget from '../components/gamification/NoSpendWidget';
import SpendingStreakBadge from '../components/gamification/SpendingStreakBadge';

const DashboardPage = () => {
  const { profile } = useAuthStore();
  const { transactions, fetchTransactions, getMonthlySummary, getDailySpending } = useTransactionStore();
  const { budgets, fetchBudgets, getBudgetVsActual } = useBudgetStore();
  const { fetchGamificationData } = useGamificationStore();
  
  const [loading, setLoading] = useState(true);
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchTransactions(), fetchBudgets(), fetchGamificationData()]);
      setLoading(false);
    };
    loadData();
  }, [fetchTransactions, fetchBudgets, fetchGamificationData]);

  const { days, isPayday } = getDaysUntilPayday(profile?.payday_date || 25);
  const firstName = profile?.full_name?.split(' ')[0] || 'Student';

  const monthlySummary = getMonthlySummary();
  const recentTransactions = transactions.slice(0, 5);
  const budgetVsActual = getBudgetVsActual(transactions);

  // Calculate overall budget progress
  const totalBudgeted = budgets.reduce((sum, b) => sum + parseFloat(b.budget_amount), 0);
  const totalSpent = budgetVsActual.reduce((sum, b) => sum + b.spent, 0);
  const overallBudgetPercent = totalBudgeted > 0 ? Math.min((totalSpent / totalBudgeted) * 100, 100) : 0;
  const budgetStatusColor = overallBudgetPercent > 90 ? 'var(--color-danger)' : overallBudgetPercent > 75 ? 'var(--color-warning)' : 'var(--color-success)';

  // Sparkline calculation (simplified for CSS rendering)
  const dailySpending = getDailySpending();
  const maxDaily = Math.max(...dailySpending.map(d => d.amount), 1); // Avoid div by 0

  return (
    <div className="page-container pb-24 sm:pb-8">
      {/* Header section */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between mb-6"
      >
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-[var(--color-text-primary)]">
            {getGreeting()}, {firstName} 👋
          </h1>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-2">
            <p className="text-sm text-[var(--color-text-secondary)]">
              {isPayday
                ? 'Payday TODAY! 🎉 Time to update your budget.'
                : `Payday in ${days} day${days !== 1 ? 's' : ''} — hang tight! 💪`}
            </p>
            <SpendingStreakBadge />
          </div>
        </div>
        <div className="w-10 h-10 rounded-full bg-[var(--color-bg-elevated)] flex items-center justify-center text-lg shadow-sm border border-[var(--color-border)]">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="Avatar" className="w-full h-full rounded-full object-cover" />
          ) : (
             <span className="font-bold text-[var(--color-text-secondary)]">
               {firstName.charAt(0).toUpperCase()}
             </span>
          )}
        </div>
      </motion.div>

      {loading ? (
        <div className="grid gap-4">
           <div className="skeleton h-32 w-full"></div>
           <div className="grid grid-cols-2 gap-4"><div className="skeleton h-24"></div><div className="skeleton h-24"></div></div>
           <div className="skeleton h-64 w-full"></div>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <LevelBadge />
          
          {/* Main Balance / Quick Stats Card */}
          <motion.div
            className="glass-card overflow-hidden relative"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            {/* Background decoration */}
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-[var(--color-accent)] opacity-10 rounded-full blur-3xl"></div>
            
            <div className="p-6">
               <p className="text-[var(--color-text-secondary)] text-sm font-medium mb-2 flex items-center gap-2">
                 <Wallet size={16} /> Net Balance (This Month)
               </p>
               <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-[var(--color-text-primary)] mb-6 tracking-tight break-words">
                 {formatCurrency(monthlySummary.net)}
               </h2>
               
               <div className="flex gap-4">
                 <div className="flex-1 bg-[var(--color-bg-elevated)] rounded-xl p-3 border border-[var(--color-border)]">
                   <div className="flex items-center gap-1 text-[var(--color-text-secondary)] text-xs mb-1">
                     <TrendingUp size={14} className="text-[var(--color-success)]" /> Income
                   </div>
                   <p className="font-semibold text-sm">{formatCurrency(monthlySummary.income)}</p>
                 </div>
                 <div className="flex-1 bg-[var(--color-bg-elevated)] rounded-xl p-3 border border-[var(--color-border)]">
                   <div className="flex items-center gap-1 text-[var(--color-text-secondary)] text-xs mb-1">
                     <TrendingDown size={14} className="text-[var(--color-danger)]" /> Spent
                   </div>
                   <p className="font-semibold text-sm">{formatCurrency(monthlySummary.expenses)}</p>
                 </div>
               </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Monthly Budget Progress */}
            <motion.div
              className="glass-card p-5 flex flex-col justify-between"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex justify-between items-start mb-4">
                 <div>
                    <h3 className="font-semibold flex items-center gap-2 mb-1">
                       <Target size={18} className="text-[var(--color-accent)]" /> Budget Progress
                    </h3>
                    <p className="text-xs text-[var(--color-text-secondary)]">Total across all envelopes</p>
                 </div>
                 <Link to="/budget" className="text-[var(--color-text-tertiary)] hover:text-[var(--color-accent)] transition-colors">
                    <ChevronRight size={20} />
                 </Link>
              </div>

              {totalBudgeted > 0 ? (
                 <div>
                    <div className="flex justify-between items-end mb-2">
                       <p className="font-display font-bold text-xl">{formatCurrency(totalSpent)}</p>
                       <p className="text-xs text-[var(--color-text-secondary)]">of {formatCurrency(totalBudgeted)}</p>
                    </div>
                    <div className="h-3 w-full bg-[var(--color-bg-elevated)] rounded-full overflow-hidden border border-[var(--color-border)]">
                       <motion.div 
                         className="h-full rounded-full"
                         style={{ backgroundColor: budgetStatusColor }}
                         initial={{ width: 0 }}
                         animate={{ width: `${overallBudgetPercent}%` }}
                         transition={{ duration: 1, ease: "easeOut" }}
                       />
                    </div>
                 </div>
              ) : (
                 <div className="bg-[var(--color-bg-elevated)] p-4 rounded-xl text-center border border-[var(--color-border)]">
                    <p className="text-sm text-[var(--color-text-secondary)] mb-2">No budget set up yet.</p>
                    <Link to="/budget" className="text-xs font-semibold text-[var(--color-accent)]">Setup Budget →</Link>
                 </div>
              )}
            </motion.div>

            {/* Weekly Spending Sparkline */}
            <motion.div
              className="glass-card p-5 flex flex-col justify-between"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
               <div className="flex justify-between items-start mb-4">
                 <div>
                    <h3 className="font-semibold flex items-center gap-2 mb-1">
                       <Calendar size={18} className="text-[var(--color-info)]" /> Last 7 Days
                    </h3>
                    <p className="text-xs text-[var(--color-text-secondary)]">Daily expense overview</p>
                 </div>
              </div>
              <div className="flex items-end justify-between h-16 gap-1 pt-4">
                 {dailySpending.map((day, i) => {
                    const heightPercent = Math.max((day.amount / maxDaily) * 100, 4); // min height 4%
                    return (
                       <div key={i} className="flex flex-col items-center gap-1 flex-1 relative group">
                          {/* Tooltip */}
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[var(--color-bg-elevated)] border border-[var(--color-border)] text-[0.6rem] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20 pointer-events-none shadow-md">
                             {formatCurrency(day.amount)}
                          </div>
                          {/* Bar */}
                          <motion.div 
                             className="w-full bg-[var(--color-info)] rounded-sm opacity-80 group-hover:opacity-100 transition-opacity"
                             initial={{ height: 0 }}
                             animate={{ height: `${heightPercent}%` }}
                             transition={{ duration: 0.5, delay: i * 0.05 }}
                          />
                          <span className="text-[0.6rem] text-[var(--color-text-tertiary)] uppercase">{day.day[0]}</span>
                       </div>
                    )
                 })}
              </div>
            </motion.div>
          </div>

          {/* Weekly Challenges Component */}
          <WeeklyChallenges />

          {/* No-Spend Widget */}
          <NoSpendWidget />

          {/* Recent Transactions */}
          <motion.div
            className="glass-card overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
             <div className="p-5 border-b border-[var(--color-border)] flex justify-between items-center bg-[var(--color-bg-card)]">
                <h3 className="font-semibold">Recent Transactions</h3>
                <Link to="/transactions" className="text-xs font-semibold text-[var(--color-accent)] flex items-center">
                   View All <ChevronRight size={14} />
                </Link>
             </div>
             
             <div className="flex flex-col">
                {recentTransactions.length > 0 ? (
                   recentTransactions.map((t, i) => {
                      const cat = getCategoryById(t.category);
                      return (
                         <div key={t.id} className="p-4 flex items-center justify-between border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-bg-card-hover)] transition-colors">
                            <div className="flex items-center gap-3">
                               <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg bg-[var(--color-bg-elevated)] flex-shrink-0">
                                  {cat.emoji}
                               </div>
                               <div>
                                  <p className="font-semibold text-sm truncate max-w-[120px] sm:max-w-[200px]">{cat.label}</p>
                                  <p className="text-xs text-[var(--color-text-tertiary)]">{t.note || formatTransactionDate(t.date)}</p>
                               </div>
                            </div>
                            <div className="text-right">
                               <p className={`font-display font-semibold text-sm ${t.type === 'expense' ? 'text-[var(--color-text-primary)]' : t.type === 'income' ? 'text-[var(--color-success)]' : 'text-[var(--color-text-secondary)]'}`}>
                                  {t.type === 'expense' ? '-' : '+'}{formatCurrency(t.amount)}
                               </p>
                            </div>
                         </div>
                      )
                   })
                ) : (
                   <div className="p-8 text-center text-[var(--color-text-secondary)] flex flex-col items-center justify-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-[var(--color-bg-elevated)] flex items-center justify-center text-xl">👻</div>
                      <p className="text-sm">No transactions yet.</p>
                   </div>
                )}
             </div>
          </motion.div>
        </div>
      )}

      {/* Floating Action Button (Mobile) - Only visible when scrolling or fixed at bottom */}
      <button
        className="fixed bottom-[calc(var(--bottom-nav-height)+16px)] right-4 w-14 h-14 bg-[var(--color-accent)] text-[var(--color-text-inverse)] rounded-full flex items-center justify-center shadow-lg shadow-[var(--color-accent-glow)] md:hidden z-40 transition-transform active:scale-95"
        onClick={() => setIsTxModalOpen(true)}
      >
        <span className="text-2xl font-light mb-1">+</span>
      </button>

      {/* Desktop FAB equivalent (optional, but good for quick add anywhere) */}
      <div className="hidden md:block fixed bottom-8 right-8 z-40">
         <button
           className="btn btn-primary shadow-lg shadow-[var(--color-accent-glow)] rounded-full px-5 py-3 flex items-center gap-2"
           onClick={() => setIsTxModalOpen(true)}
         >
           <span className="text-xl">+</span> Add Transaction
         </button>
      </div>

      <TransactionModal 
         isOpen={isTxModalOpen} 
         onClose={() => setIsTxModalOpen(false)} 
      />
    </div>
  );
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Morning';
  if (hour < 17) return 'Afternoon';
  return 'Evening';
}

export default DashboardPage;
