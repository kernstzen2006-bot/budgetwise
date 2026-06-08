import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, PiggyBank, Lock, Unlock, TrendingUp, Calendar, ArrowRight, ArrowDownRight, Edit2 } from 'lucide-react';
import useSavingsStore from '../stores/savingsStore';
import { formatCurrency } from '../lib/formatters';
import SavingsGoalModal from '../components/savings/SavingsGoalModal';
import toast from 'react-hot-toast';

const SavingsPage = () => {
  const { goals, roundUpJar, loading, fetchSavingsData, getTotalSavings, getGoalProgress, addContribution, transferRoundUpToGoal } = useSavingsStore();
  
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [activeGoalForDeposit, setActiveGoalForDeposit] = useState(null);
  const [depositAmount, setDepositAmount] = useState('');
  const [isWithdraw, setIsWithdraw] = useState(false);

  useEffect(() => {
    fetchSavingsData();
  }, [fetchSavingsData]);

  const totalSaved = getTotalSavings();

  const handleOpenGoalModal = (goal = null) => {
    setEditingGoal(goal);
    setIsGoalModalOpen(true);
  };

  const handleOpenDepositModal = (goal, withdraw = false) => {
    setActiveGoalForDeposit(goal);
    setIsWithdraw(withdraw);
    setDepositAmount('');
    setIsDepositModalOpen(true);
  };

  const handleDepositSubmit = async () => {
     if (!depositAmount || isNaN(parseFloat(depositAmount)) || parseFloat(depositAmount) <= 0) return;
     
     const amount = parseFloat(depositAmount) * (isWithdraw ? -1 : 1);
     const { error } = await addContribution(activeGoalForDeposit.id, amount, isWithdraw ? 'Withdrawal' : 'Deposit');
     
     if (error) {
        toast.error(error);
     } else {
        toast.success(isWithdraw ? 'Funds withdrawn!' : 'Funds added! 🎉');
        setIsDepositModalOpen(false);
     }
  };

  const handleTransferRoundup = async (goalId) => {
     if (roundUpJar.total <= 0) return;
     const { error } = await transferRoundUpToGoal(goalId, roundUpJar.total);
     if (error) {
        toast.error(error);
     } else {
        toast.success(`Transferred ${formatCurrency(roundUpJar.total)} from jar!`);
     }
  };

  return (
    <div className="page-container flex flex-col min-h-screen pb-24 sm:pb-8">
      <div className="page-header flex justify-between items-end flex-shrink-0 mb-6">
        <div>
          <h1 className="page-title">Savings</h1>
          <p className="page-subtitle">Build your future, one rand at a time.</p>
        </div>
        <button className="btn btn-primary btn-sm hide-mobile" onClick={() => handleOpenGoalModal()}>
          <Plus size={16} /> New Goal
        </button>
      </div>

      {loading ? (
        <div className="grid gap-4">
           <div className="skeleton h-32 w-full"></div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="skeleton h-48"></div>
              <div className="skeleton h-48"></div>
           </div>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          
          {/* Top Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
             {/* Total Saved */}
             <div className="glass-card p-5 border-l-4 border-l-[var(--color-accent)] relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 text-6xl opacity-10">🐷</div>
                <p className="text-sm font-medium text-[var(--color-text-secondary)] mb-1">Total Saved</p>
                <h2 className="text-3xl font-display font-bold text-[var(--color-text-primary)] mb-2">
                   {formatCurrency(totalSaved)}
                </h2>
                <div className="flex items-center gap-1 text-xs text-[var(--color-success)] font-medium">
                   <TrendingUp size={14} /> Across {goals.length} goals + Jar
                </div>
             </div>

             {/* Round-up Jar */}
             <div className="glass-card p-5 bg-gradient-to-br from-[var(--color-bg-card)] to-[var(--color-bg-elevated)] border border-[var(--color-border)]">
                <div className="flex justify-between items-start mb-2">
                   <p className="text-sm font-medium text-[var(--color-text-secondary)] flex items-center gap-2">
                      <PiggyBank size={16} className="text-[var(--color-info)]" /> Round-up Jar
                   </p>
                   {roundUpJar.total > 0 && goals.length > 0 && (
                      <div className="group relative">
                         <button className="btn btn-ghost btn-sm p-1 px-2 text-xs">
                            Empty Jar <ArrowRight size={12} className="ml-1" />
                         </button>
                         {/* Simple dropdown to pick goal */}
                         <div className="absolute right-0 top-full mt-1 bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-md shadow-lg p-2 hidden group-hover:block z-20 w-48">
                            <p className="text-[0.65rem] text-[var(--color-text-tertiary)] uppercase mb-1 px-2">Transfer to...</p>
                            {goals.map(g => (
                               <button 
                                 key={g.id} 
                                 onClick={() => handleTransferRoundup(g.id)}
                                 className="w-full text-left px-2 py-1.5 text-xs hover:bg-[var(--color-bg-card)] rounded transition-colors flex items-center gap-2"
                               >
                                  {g.emoji} {g.name}
                               </button>
                            ))}
                         </div>
                      </div>
                   )}
                </div>
                <h2 className="text-3xl font-display font-bold text-[var(--color-info)] mb-2">
                   {formatCurrency(roundUpJar.total)}
                </h2>
                <p className="text-xs text-[var(--color-text-secondary)]">Spare change saved from expenses</p>
             </div>
          </div>

          {/* Goals List */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider text-sm">Your Goals</h3>
            </div>

            {goals.length === 0 ? (
               <div className="glass-card p-12 text-center flex flex-col items-center justify-center">
                 <div className="text-4xl mb-4">🎯</div>
                 <h3 className="font-display text-lg font-semibold mb-2">No savings goals yet</h3>
                 <p className="text-[var(--color-text-secondary)] text-sm mb-6">Create a goal to start saving for emergencies, a laptop, or a trip.</p>
                 <button className="btn btn-primary" onClick={() => handleOpenGoalModal()}>
                   Create Your First Goal
                 </button>
               </div>
            ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {goals.map((goal, i) => {
                     const { percent, remaining } = getGoalProgress(goal.id);
                     const isLocked = goal.is_locked && new Date(goal.lock_until) > new Date();
                     
                     return (
                        <motion.div 
                           key={goal.id}
                           initial={{ opacity: 0, y: 10 }}
                           animate={{ opacity: 1, y: 0 }}
                           transition={{ delay: i * 0.1 }}
                           className="glass-card-static overflow-hidden flex flex-col"
                        >
                           {/* Goal Header */}
                           <div className="p-4 border-b border-[var(--color-border)] flex justify-between items-start bg-[var(--color-bg-card)] gap-2">
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                 <div className="w-11 h-11 rounded-xl bg-[var(--color-bg-elevated)] flex items-center justify-center text-xl shadow-sm border border-[var(--color-border)] flex-shrink-0">
                                    {goal.emoji}
                                 </div>
                                 <div className="min-w-0 flex-1">
                                    <h3 className="font-semibold font-display text-base truncate">{goal.name}</h3>
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--color-text-tertiary)] mt-0.5">
                                       {goal.target_date && <span className="flex items-center gap-1"><Calendar size={11}/> {new Date(goal.target_date).toLocaleDateString()}</span>}
                                       {isLocked && <span className="flex items-center gap-1 text-[var(--color-danger)]"><Lock size={11}/> Locked</span>}
                                    </div>
                                 </div>
                              </div>
                              <button onClick={() => handleOpenGoalModal(goal)} className="text-[var(--color-text-tertiary)] hover:text-white p-1 flex-shrink-0">
                                 <Edit2 size={15} />
                              </button>
                           </div>
                           
                           {/* Goal Body (Progress) */}
                           <div className="p-4 flex-1 flex flex-col justify-center">
                              <div className="flex justify-between items-end mb-2">
                                 <p className="font-display font-bold text-2xl">{formatCurrency(goal.current_amount)}</p>
                                 <p className="text-xs text-[var(--color-text-secondary)] font-medium">of {formatCurrency(goal.target_amount)}</p>
                              </div>
                              
                              <div className="h-3 w-full bg-[var(--color-bg-elevated)] rounded-full overflow-hidden border border-[var(--color-border)] relative mb-2">
                                 <motion.div 
                                    className="h-full rounded-full relative"
                                    style={{ backgroundColor: percent >= 100 ? 'var(--color-success)' : 'var(--color-accent)' }}
                                    initial={{ width: 0 }}
                                    animate={{ width: `${percent}%` }}
                                    transition={{ duration: 1, ease: "easeOut" }}
                                 >
                                    {/* Shimmer effect for progress bar */}
                                    <div className="absolute inset-0 bg-white/20" style={{ backgroundImage: 'linear-gradient(45deg,rgba(255,255,255,.15) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.15) 50%,rgba(255,255,255,.15) 75%,transparent 75%,transparent)', backgroundSize: '1rem 1rem' }}></div>
                                 </motion.div>
                              </div>
                              
                              <p className="text-xs text-[var(--color-text-secondary)] text-right">
                                 {percent >= 100 ? 'Goal reached! 🎉' : `${formatCurrency(remaining)} to go (${Math.round(percent)}%)`}
                              </p>
                           </div>
                           
                           {/* Goal Footer (Actions) */}
                           <div className="p-3 bg-[var(--color-bg-elevated)] flex gap-2 border-t border-[var(--color-border)]">
                              <button 
                                 className="btn btn-primary flex-1 btn-sm py-2"
                                 onClick={() => handleOpenDepositModal(goal, false)}
                              >
                                 <Plus size={14} /> Deposit
                              </button>
                              <button 
                                 className={`btn btn-secondary flex-1 btn-sm py-2 ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                                 onClick={() => !isLocked && handleOpenDepositModal(goal, true)}
                                 title={isLocked ? "Locked to prevent impulse withdrawals" : "Withdraw"}
                              >
                                 {isLocked ? <Lock size={14} className="text-[var(--color-danger)]" /> : <ArrowDownRight size={14} />} Withdraw
                              </button>
                           </div>
                        </motion.div>
                     );
                  })}
               </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Action Button (Mobile) */}
      <button
        className="fixed bottom-[calc(var(--bottom-nav-height)+16px)] right-4 w-14 h-14 bg-[var(--color-accent)] text-[var(--color-text-inverse)] rounded-full flex items-center justify-center shadow-lg shadow-[var(--color-accent-glow)] md:hidden z-30"
        onClick={() => handleOpenGoalModal()}
      >
        <Plus size={24} />
      </button>

      {/* Modals */}
      <SavingsGoalModal 
         isOpen={isGoalModalOpen} 
         onClose={() => setIsGoalModalOpen(false)} 
         existingGoal={editingGoal}
      />

      <AnimatePresence>
        {isDepositModalOpen && activeGoalForDeposit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsDepositModalOpen(false)} />
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card w-full max-w-sm relative z-10 p-5"
            >
               <h3 className="text-lg font-display font-bold mb-4 flex items-center gap-2">
                 <span>{activeGoalForDeposit.emoji}</span>
                 <span>{isWithdraw ? 'Withdraw from' : 'Deposit to'} {activeGoalForDeposit.name}</span>
               </h3>

               {isWithdraw && activeGoalForDeposit.is_locked && new Date(activeGoalForDeposit.lock_until) > new Date() && (
                  <div className="mb-4 p-3 rounded-lg bg-[var(--color-danger-bg)] border border-[var(--color-danger)] text-sm">
                     <p className="font-bold text-[var(--color-danger)] flex items-center gap-1 mb-1"><Lock size={14}/> Goal is locked</p>
                     <p>Nice try! This goal is locked until {new Date(activeGoalForDeposit.lock_until).toLocaleDateString()} to prevent impulse spending.</p>
                  </div>
               )}
               
               <div className="mb-6">
                  <label className="input-label mb-1 block">Amount</label>
                  <div className="flex items-center gap-2 border border-[var(--color-border)] bg-[var(--color-bg-input)] rounded-md px-3 py-2 focus-within:border-[var(--color-accent)]">
                     <span className="text-[var(--color-text-secondary)] font-bold">R</span>
                     <input 
                        type="number"
                        className="bg-transparent w-full focus:outline-none text-xl"
                        value={depositAmount}
                        onChange={(e) => setDepositAmount(e.target.value)}
                        placeholder="0.00"
                        min="0"
                        step="10"
                        autoFocus
                        disabled={isWithdraw && activeGoalForDeposit.is_locked && new Date(activeGoalForDeposit.lock_until) > new Date()}
                     />
                  </div>
                  {isWithdraw && (
                     <p className="text-xs text-[var(--color-text-secondary)] mt-2">
                        Available: {formatCurrency(activeGoalForDeposit.current_amount)}
                     </p>
                  )}
               </div>

               <div className="flex gap-3">
                  <button className="btn btn-ghost flex-1" onClick={() => setIsDepositModalOpen(false)}>Cancel</button>
                  <button 
                     className={`btn flex-1 ${isWithdraw ? 'btn-danger' : 'btn-primary'}`} 
                     onClick={handleDepositSubmit}
                     disabled={!depositAmount || (isWithdraw && activeGoalForDeposit.is_locked && new Date(activeGoalForDeposit.lock_until) > new Date())}
                  >
                     Confirm
                  </button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default SavingsPage;
