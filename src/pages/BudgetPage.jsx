import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Settings, AlertCircle, TrendingUp, Info, Trash2 } from 'lucide-react';
import useBudgetStore from '../stores/budgetStore';
import useTransactionStore from '../stores/transactionStore';
import useAuthStore from '../stores/authStore';
import { formatCurrency, getCurrentBudgetMonth } from '../lib/formatters';
import { getCategoryById, EXPENSE_CATEGORIES } from '../lib/constants';
import toast from 'react-hot-toast';

const BudgetPage = () => {
  const { budgets, fetchBudgets, setBudget, deleteBudget, getBudgetVsActual, getBudgetSummary } = useBudgetStore();
  const { transactions, fetchTransactions } = useTransactionStore();
  const { profile } = useAuthStore();
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [budgetAmountInput, setBudgetAmountInput] = useState('');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchBudgets(), fetchTransactions()]);
      setLoading(false);
    };
    loadData();
  }, [fetchBudgets, fetchTransactions]);

  const budgetVsActual = getBudgetVsActual(transactions);
  const summary = getBudgetSummary(transactions, profile?.monthly_income);

  const handleOpenEdit = (categoryId) => {
    const existing = budgets.find(b => b.category === categoryId);
    setEditingCategory(categoryId);
    setBudgetAmountInput(existing ? existing.budget_amount.toString() : '');
    setIsModalOpen(true);
  };

  const handleSaveBudget = async () => {
    if (!budgetAmountInput || isNaN(parseFloat(budgetAmountInput)) || parseFloat(budgetAmountInput) < 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    const { error } = await setBudget(editingCategory, parseFloat(budgetAmountInput));
    if (error) {
      toast.error('Failed to save budget');
    } else {
      toast.success('Budget updated! 🎯');
      setIsModalOpen(false);
    }
  };

  const handleDeleteBudget = async () => {
    const existing = budgets.find(b => b.category === editingCategory);
    if (!existing) return;

    if (window.confirm('Are you sure you want to delete this budget?')) {
      const { error } = await deleteBudget(existing.id);
      if (error) {
        toast.error('Failed to delete budget');
      } else {
        toast.success('Budget deleted');
        setIsModalOpen(false);
      }
    }
  };

  const unbudgetedCategories = EXPENSE_CATEGORIES.filter(
    c => !budgets.find(b => b.category === c.id)
  );

  return (
    <div className="page-container flex flex-col min-h-screen pb-24 sm:pb-8">
      <div className="page-header flex justify-between items-end flex-shrink-0 mb-6">
        <div>
          <h1 className="page-title">Budget</h1>
          <p className="page-subtitle">Assign every rand a job. Month of {new Date().toLocaleString('en-ZA', { month: 'long', year: 'numeric' })}</p>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4">
           <div className="skeleton h-32 w-full"></div>
           <div className="skeleton h-20 w-full"></div>
           <div className="skeleton h-20 w-full"></div>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Summary Card */}
          <div className="glass-card p-6 border-t-4" style={{ borderTopColor: summary.unassigned >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-semibold text-lg">Budget Summary</h2>
              <div className="badge badge-info text-xs">
                {summary.categoryCount} Categories
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
               <div className="flex flex-col">
                 <span className="text-[var(--color-text-secondary)] text-sm mb-1">Monthly Income</span>
                 <span className="font-display text-xl sm:text-2xl font-bold break-words">{formatCurrency(summary.monthlyIncome)}</span>
               </div>
               
               <div className="flex flex-col sm:border-l sm:pl-6 border-[var(--color-border)]">
                 <span className="text-[var(--color-text-secondary)] text-sm mb-1">Total Budgeted</span>
                 <span className="font-display text-xl sm:text-2xl font-bold break-words">{formatCurrency(summary.totalBudgeted)}</span>
               </div>

               <div className="flex flex-col sm:border-l sm:pl-6 border-[var(--color-border)]">
                 <span className="text-[var(--color-text-secondary)] text-sm mb-1">Unassigned Pool</span>
                 <span className={`font-display text-xl sm:text-2xl font-bold break-words ${summary.unassigned < 0 ? 'text-[var(--color-danger)]' : summary.unassigned > 0 ? 'text-[var(--color-success)]' : ''}`}>
                   {formatCurrency(summary.unassigned)}
                 </span>
                 {summary.unassigned < 0 && (
                   <span className="text-xs text-[var(--color-danger)] mt-1 flex items-center gap-1">
                     <AlertCircle size={12}/> Overbudgeted
                   </span>
                 )}
               </div>
            </div>
          </div>

          {/* Budget Categories List */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider text-sm">Your Envelopes</h3>
              <button 
                className="btn btn-ghost btn-sm text-xs"
                onClick={() => {
                  if (unbudgetedCategories.length > 0) {
                     handleOpenEdit(unbudgetedCategories[0].id);
                  } else {
                     toast("All categories have a budget!", { icon: '🙌' });
                  }
                }}
              >
                <Plus size={14} /> Add Category
              </button>
            </div>

            <div className="grid gap-3">
              {budgetVsActual.length === 0 ? (
                 <div className="glass-card-static p-8 text-center border-dashed border-2 border-[var(--color-border)]">
                    <div className="text-4xl mb-3">📬</div>
                    <p className="font-semibold mb-1">No budgets set up yet.</p>
                    <p className="text-sm text-[var(--color-text-secondary)] mb-4">Start assigning your income to categories.</p>
                    <button className="btn btn-primary btn-sm" onClick={() => handleOpenEdit(EXPENSE_CATEGORIES[0].id)}>
                      Create First Budget
                    </button>
                 </div>
              ) : (
                budgetVsActual.map((b) => {
                  const cat = getCategoryById(b.category);
                  const progressColor = b.status === 'over' ? 'var(--color-danger)' : b.status === 'warning' ? 'var(--color-warning)' : 'var(--color-success)';
                  
                  return (
                    <div key={b.id} className="glass-card-static p-4 hover:bg-[var(--color-bg-card-hover)] transition-colors cursor-pointer" onClick={() => handleOpenEdit(b.category)}>
                      <div className="flex justify-between items-start mb-2 gap-3">
                         <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg bg-[var(--color-bg-elevated)] flex-shrink-0">
                               {cat.emoji}
                            </div>
                            <div className="min-w-0">
                               <p className="font-semibold text-sm truncate">{cat.label}</p>
                               <p className="text-xs text-[var(--color-text-tertiary)] truncate">
                                  {b.remaining >= 0 ? `${formatCurrency(b.remaining)} left` : `${formatCurrency(Math.abs(b.remaining))} over`}
                               </p>
                            </div>
                         </div>
                         <div className="text-right flex-shrink-0">
                            <p className="font-display font-semibold text-sm">{formatCurrency(b.spent)}</p>
                            <p className="text-xs text-[var(--color-text-secondary)]">of {formatCurrency(b.budgetAmount)}</p>
                         </div>
                      </div>
                      
                      {/* Progress Bar */}
                      <div className="h-2 w-full bg-[var(--color-bg-elevated)] rounded-full overflow-hidden mt-3 relative">
                         <motion.div 
                           className="absolute top-0 left-0 bottom-0 rounded-full"
                           style={{ backgroundColor: progressColor }}
                           initial={{ width: 0 }}
                           animate={{ width: `${Math.min(b.percentUsed, 100)}%` }}
                           transition={{ duration: 0.5, ease: "easeOut" }}
                         />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Action Button (Mobile) */}
      <button
        className="fixed bottom-[calc(var(--bottom-nav-height)+16px)] right-4 w-14 h-14 bg-[var(--color-accent)] text-[var(--color-text-inverse)] rounded-full flex items-center justify-center shadow-lg shadow-[var(--color-accent-glow)] md:hidden z-30"
        onClick={() => {
          if (unbudgetedCategories.length > 0) {
            handleOpenEdit(unbudgetedCategories[0].id);
          } else {
            toast("All categories have a budget!", { icon: '🙌' });
          }
        }}
      >
        <Plus size={24} />
      </button>

      {/* Edit Budget Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card w-full max-w-sm relative z-10 p-5"
            >
               <h3 className="text-lg font-display font-bold mb-4 flex items-center gap-2">
                 {editingCategory ? (
                   <>
                     <span>{getCategoryById(editingCategory).emoji}</span>
                     <span>Budget for {getCategoryById(editingCategory).label}</span>
                   </>
                 ) : 'Set Budget'}
               </h3>

               {/* Category Dropdown if selecting new */}
               <div className="mb-4">
                  <label className="input-label mb-1 block">Category</label>
                  <select 
                     className="input py-2 px-3 text-sm w-full"
                     value={editingCategory || ''}
                     onChange={(e) => setEditingCategory(e.target.value)}
                  >
                     <option value="" disabled>Select a category...</option>
                     {EXPENSE_CATEGORIES.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.emoji} {cat.label}</option>
                     ))}
                  </select>
               </div>
               
               <div className="mb-6">
                  <label className="input-label mb-1 block">Monthly Limit</label>
                  <div className="flex items-center gap-2 border border-[var(--color-border)] bg-[var(--color-bg-input)] rounded-md px-3 py-2 focus-within:border-[var(--color-accent)]">
                     <span className="text-[var(--color-text-secondary)] font-bold">R</span>
                     <input 
                        type="number"
                        className="bg-transparent w-full focus:outline-none"
                        value={budgetAmountInput}
                        onChange={(e) => setBudgetAmountInput(e.target.value)}
                        placeholder="0.00"
                        min="0"
                        step="10"
                        autoFocus
                     />
                  </div>
               </div>

               <div className="flex gap-3">
                  {budgets.find(b => b.category === editingCategory) && (
                     <button 
                        className="btn btn-secondary border border-[var(--color-danger)] text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)] hover:text-white px-4" 
                        onClick={handleDeleteBudget}
                     >
                        <Trash2 size={20} />
                     </button>
                  )}
                  <button className="btn btn-ghost flex-1" onClick={() => setIsModalOpen(false)}>Cancel</button>
                  <button className="btn btn-primary flex-1" onClick={handleSaveBudget} disabled={!editingCategory}>Save</button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BudgetPage;
