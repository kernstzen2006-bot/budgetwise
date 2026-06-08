import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Users, ArrowUpRight, ArrowDownRight, CheckCircle, X } from 'lucide-react';
import useDebtStore from '../stores/debtStore';
import { formatCurrency } from '../lib/formatters';
import toast from 'react-hot-toast';

const DebtModal = ({ isOpen, onClose }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState('owing'); // 'owing' = I owe them, 'owed' = They owe me
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { addDebt } = useDebtStore();

  useEffect(() => {
    if (isOpen) {
      setName('');
      setType('owing');
      setAmount('');
      setDueDate('');
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !amount || parseFloat(amount) <= 0) {
      toast.error('Please enter valid details');
      return;
    }

    setIsSubmitting(true);
    const { error } = await addDebt({
      name,
      type,
      amount_total: parseFloat(amount),
      amount_paid: 0,
      due_date: dueDate || null,
    });
    setIsSubmitting(false);

    if (error) {
      toast.error(error);
    } else {
      toast.success('Debt logged! 📝');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
        
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="glass-card w-full max-w-sm relative z-10 p-5"
        >
           <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-display font-bold">Log Debt</h3>
              <button onClick={onClose}><X size={20} className="text-[var(--color-text-secondary)]"/></button>
           </div>

           <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              
              <div className="flex bg-[var(--color-bg-input)] p-1 rounded-lg">
                <button
                  type="button"
                  className={`flex-1 py-2 text-xs font-medium rounded-md transition-all flex items-center justify-center gap-1 ${type === 'owing' ? 'bg-[var(--color-bg-elevated)] shadow-sm text-white' : 'text-[var(--color-text-secondary)]'}`}
                  onClick={() => setType('owing')}
                >
                  <ArrowDownRight size={14} className={type === 'owing' ? 'text-[var(--color-danger)]' : ''} /> I owe someone
                </button>
                <button
                  type="button"
                  className={`flex-1 py-2 text-xs font-medium rounded-md transition-all flex items-center justify-center gap-1 ${type === 'owed' ? 'bg-[var(--color-bg-elevated)] shadow-sm text-white' : 'text-[var(--color-text-secondary)]'}`}
                  onClick={() => setType('owed')}
                >
                  <ArrowUpRight size={14} className={type === 'owed' ? 'text-[var(--color-success)]' : ''} /> Someone owes me
                </button>
              </div>

              <div>
                 <label className="input-label mb-1 block">Who?</label>
                 <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="e.g. John, NSFAS, Bank" required />
              </div>

              <div>
                <label className="input-label mb-1 block">Amount</label>
                <div className="flex items-center gap-2 border border-[var(--color-border)] bg-[var(--color-bg-input)] rounded-md px-3 py-2 focus-within:border-[var(--color-accent)]">
                  <span className="text-[var(--color-text-secondary)] font-bold">R</span>
                  <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="bg-transparent w-full focus:outline-none" placeholder="0.00" min="1" required />
                </div>
              </div>

              <div>
                 <label className="input-label mb-1 block">Due Date (Optional)</label>
                 <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="input text-sm" />
              </div>

              <button type="submit" className="btn btn-primary w-full mt-2" disabled={isSubmitting || !name || !amount}>
                {isSubmitting ? 'Saving...' : 'Save Record'}
              </button>
           </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const DebtsPage = () => {
  const { debts, loading, fetchDebts, getSummary, updateDebtPayment, deleteDebt } = useDebtStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchDebts();
  }, [fetchDebts]);

  const summary = getSummary();
  const activeDebts = debts.filter(d => !d.is_paid_off && parseFloat(d.remaining_amount) > 0);
  const settledDebts = debts.filter(d => d.is_paid_off || parseFloat(d.remaining_amount) <= 0);

  const handleSettle = async (id, total) => {
     await updateDebtPayment(id, total);
     toast.success("Debt marked as settled! 🎉");
  };

  return (
    <div className="page-container flex flex-col min-h-screen pb-24 sm:pb-8">
      <div className="page-header flex justify-between items-end mb-6">
        <div>
          <h1 className="page-title">IOUs & Debts</h1>
          <p className="page-subtitle">Keep track of who owes who.</p>
        </div>
        <button className="btn btn-primary btn-sm hide-mobile" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} /> Log Debt
        </button>
      </div>

      {loading ? (
         <div className="skeleton h-32 w-full"></div>
      ) : (
         <div className="flex flex-col gap-6">
            
            {/* Summary Cards */}
            <div className="grid grid-cols-2 gap-4">
               <div className="glass-card p-4 border-l-4 border-l-[var(--color-danger)]">
                  <p className="text-xs text-[var(--color-text-secondary)] mb-1">Total I Owe</p>
                  <h2 className="text-2xl font-display font-bold text-[var(--color-text-primary)]">{formatCurrency(summary.owing)}</h2>
               </div>
               <div className="glass-card p-4 border-l-4 border-l-[var(--color-success)]">
                  <p className="text-xs text-[var(--color-text-secondary)] mb-1">Total Owed To Me</p>
                  <h2 className="text-2xl font-display font-bold text-[var(--color-text-primary)]">{formatCurrency(summary.owed)}</h2>
               </div>
            </div>

            {/* Active List */}
            <div>
               <h3 className="font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider text-sm mb-3">Active IOUs</h3>
               {activeDebts.length === 0 ? (
                  <div className="glass-card-static p-8 text-center border-dashed border-2 border-[var(--color-border)]">
                     <p className="text-sm text-[var(--color-text-secondary)]">All settled up! No active debts.</p>
                  </div>
               ) : (
                  <div className="grid gap-3">
                     {activeDebts.map(debt => {
                        const isOwing = !debt.is_owed_to_me;
                        const remaining = parseFloat(debt.remaining_amount);
                        return (
                           <div key={debt.id} className="glass-card p-4 flex justify-between items-center">
                              <div className="flex items-center gap-3">
                                 <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-[var(--color-bg-elevated)] ${isOwing ? 'text-[var(--color-danger)]' : 'text-[var(--color-success)]'}`}>
                                    {isOwing ? <ArrowDownRight size={18} /> : <ArrowUpRight size={18} />}
                                 </div>
                                 <div>
                                    <p className="font-semibold text-sm">
                                       {isOwing ? 'I owe' : 'Owes me'}: <span className="text-[var(--color-text-primary)]">{debt.name}</span>
                                    </p>
                                    <p className="text-xs text-[var(--color-text-secondary)]">
                                       Total: {formatCurrency(debt.total_amount)}
                                    </p>
                                 </div>
                              </div>
                              <div className="flex flex-col items-end gap-2">
                                 <p className={`font-display font-bold ${isOwing ? 'text-[var(--color-danger)]' : 'text-[var(--color-success)]'}`}>
                                    {formatCurrency(remaining)}
                                 </p>
                                 <button className="btn btn-ghost btn-sm py-1 px-2 text-xs h-auto" onClick={() => handleSettle(debt.id, debt.total_amount)}>
                                    Mark Settled
                                 </button>
                              </div>
                           </div>
                        )
                     })}
                  </div>
               )}
            </div>

            {/* Settled List */}
            {settledDebts.length > 0 && (
               <div>
                  <h3 className="font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider text-sm mb-3 mt-4">Settled</h3>
                  <div className="grid gap-2 opacity-60">
                     {settledDebts.map(debt => (
                        <div key={debt.id} className="bg-[var(--color-bg-elevated)] p-3 rounded-lg flex items-center justify-between border border-[var(--color-border)]">
                           <div className="flex items-center gap-2">
                              <CheckCircle size={14} className="text-[var(--color-success)]" />
                              <span className="text-sm line-through">{debt.name}</span>
                           </div>
                           <div className="flex items-center gap-3">
                              <span className="text-xs">{formatCurrency(debt.total_amount)}</span>
                              <button onClick={() => deleteDebt(debt.id)} className="text-[var(--color-text-tertiary)] hover:text-[var(--color-danger)]"><X size={14} /></button>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
            )}
         </div>
      )}

      {/* Floating Action Button (Mobile) */}
      <button
        className="fixed bottom-[calc(var(--bottom-nav-height)+16px)] right-4 w-14 h-14 bg-[var(--color-accent)] text-[var(--color-text-inverse)] rounded-full flex items-center justify-center shadow-lg shadow-[var(--color-accent-glow)] md:hidden z-30"
        onClick={() => setIsModalOpen(true)}
      >
        <Plus size={24} />
      </button>

      <DebtModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
};

export default DebtsPage;
