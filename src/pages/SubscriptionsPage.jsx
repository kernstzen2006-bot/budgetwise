import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Repeat, Calendar, Trash2, Power, PowerOff, AlertCircle } from 'lucide-react';
import useSubscriptionStore from '../stores/subscriptionStore';
import { formatCurrency } from '../lib/formatters';
import toast from 'react-hot-toast';

const SubscriptionModal = ({ isOpen, onClose }) => {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [nextBillingDate, setNextBillingDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { addSubscription } = useSubscriptionStore();

  useEffect(() => {
    if (isOpen) {
      setName('');
      setAmount('');
      setBillingCycle('monthly');
      setNextBillingDate('');
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !amount || parseFloat(amount) <= 0 || !nextBillingDate) {
      toast.error('Please fill all fields');
      return;
    }

    setIsSubmitting(true);
    const { error } = await addSubscription({
      name,
      amount: parseFloat(amount),
      billing_cycle: billingCycle,
      next_due_date: nextBillingDate,
    });
    setIsSubmitting(false);

    if (error) {
      toast.error(error);
    } else {
      toast.success('Subscription added! 🔄');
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
           <h3 className="text-lg font-display font-bold mb-4">Add Subscription</h3>

           <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                 <label className="input-label mb-1 block">Service Name</label>
                 <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="e.g. Netflix, Spotify, Gym" required />
              </div>

              <div className="flex gap-3">
                 <div className="flex-1">
                   <label className="input-label mb-1 block">Amount</label>
                   <div className="flex items-center gap-2 border border-[var(--color-border)] bg-[var(--color-bg-input)] rounded-md px-3 py-2 focus-within:border-[var(--color-accent)]">
                     <span className="text-[var(--color-text-secondary)] font-bold">R</span>
                     <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="bg-transparent w-full focus:outline-none" placeholder="0.00" min="1" required />
                   </div>
                 </div>
                 <div className="w-1/2">
                   <label className="input-label mb-1 block">Cycle</label>
                   <select className="input text-sm py-2 px-2 h-[42px]" value={billingCycle} onChange={(e) => setBillingCycle(e.target.value)}>
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                      <option value="weekly">Weekly</option>
                   </select>
                 </div>
              </div>

              <div>
                 <label className="input-label mb-1 block">Next Billing Date</label>
                 <input type="date" value={nextBillingDate} onChange={(e) => setNextBillingDate(e.target.value)} className="input text-sm" required min={new Date().toISOString().split('T')[0]} />
              </div>

              <div className="flex gap-3 mt-2">
                 <button type="button" className="btn btn-ghost flex-1" onClick={onClose}>Cancel</button>
                 <button type="submit" className="btn btn-primary flex-1" disabled={isSubmitting || !name || !amount || !nextBillingDate}>
                   {isSubmitting ? 'Saving...' : 'Add'}
                 </button>
              </div>
           </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const SubscriptionsPage = () => {
  const { subscriptions, loading, fetchSubscriptions, getMonthlyCost, updateSubscriptionStatus, deleteSubscription } = useSubscriptionStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchSubscriptions();
  }, [fetchSubscriptions]);

  const activeSubs = subscriptions.filter(s => s.is_active);
  const pausedSubs = subscriptions.filter(s => !s.is_active);
  const monthlyCost = getMonthlyCost();

  return (
    <div className="page-container flex flex-col min-h-screen pb-24 sm:pb-8">
      <div className="page-header flex justify-between items-end mb-6">
        <div>
          <h1 className="page-title">Subscriptions</h1>
          <p className="page-subtitle">Find leaks in your monthly recurring costs.</p>
        </div>
        <button className="btn btn-primary btn-sm hide-mobile" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} /> Add Subscription
        </button>
      </div>

      {loading ? (
         <div className="skeleton h-32 w-full"></div>
      ) : (
         <div className="flex flex-col gap-6">
            
            {/* Summary */}
            <div className="glass-card p-5 border-l-4 border-l-[var(--color-info)]">
               <div className="flex justify-between items-start">
                  <div>
                     <p className="text-sm font-medium text-[var(--color-text-secondary)] mb-1">Total Monthly Cost</p>
                     <h2 className="text-3xl font-display font-bold text-[var(--color-text-primary)]">{formatCurrency(monthlyCost)}</h2>
                  </div>
                  <div className="bg-[var(--color-bg-elevated)] p-2 rounded-lg flex items-center justify-center">
                     <Repeat size={24} className="text-[var(--color-info)]" />
                  </div>
               </div>
               {monthlyCost > 500 && (
                  <p className="text-xs text-[var(--color-warning)] mt-3 flex items-center gap-1">
                     <AlertCircle size={12}/> You spend a lot on subscriptions. Review them to see if you can cut back.
                  </p>
               )}
            </div>

            {/* Active List */}
            <div>
               <h3 className="font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider text-sm mb-3">Active Services</h3>
               {activeSubs.length === 0 ? (
                  <div className="glass-card-static p-8 text-center border-dashed border-2 border-[var(--color-border)]">
                     <p className="text-sm text-[var(--color-text-secondary)]">No active subscriptions found.</p>
                  </div>
               ) : (
                  <div className="grid gap-3">
                     {activeSubs.map(sub => {
                        const nextDate = new Date(sub.next_due_date);
                        const isSoon = (nextDate - new Date()) / (1000 * 60 * 60 * 24) <= 3;

                        return (
                           <div key={sub.id} className="glass-card p-4 flex justify-between items-center group">
                              <div className="flex-1 flex flex-col sm:flex-row sm:items-center sm:justify-between pr-4">
                                 <div>
                                    <p className="font-semibold">{sub.name}</p>
                                    <p className="text-xs text-[var(--color-text-secondary)] flex items-center gap-1">
                                       <Calendar size={12} /> Next: {nextDate.toLocaleDateString()}
                                       {isSoon && <span className="text-[var(--color-danger)] font-medium ml-1">(Soon!)</span>}
                                    </p>
                                 </div>
                                 <div className="mt-2 sm:mt-0 sm:text-right">
                                    <p className="font-display font-bold">{formatCurrency(sub.amount)}</p>
                                    <p className="text-xs text-[var(--color-text-tertiary)] capitalize">per {sub.billing_cycle.replace('ly', '')}</p>
                                 </div>
                              </div>
                              <div className="flex flex-col gap-2 shrink-0 border-l border-[var(--color-border)] pl-4">
                                 <button onClick={() => updateSubscriptionStatus(sub.id, false)} className="text-[var(--color-warning)] hover:bg-[var(--color-warning-bg)] p-1.5 rounded-md transition-colors" title="Pause">
                                    <PowerOff size={16} />
                                 </button>
                                 <button onClick={() => deleteSubscription(sub.id)} className="text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)] p-1.5 rounded-md transition-colors" title="Delete">
                                    <Trash2 size={16} />
                                 </button>
                              </div>
                           </div>
                        )
                     })}
                  </div>
               )}
            </div>

            {/* Paused List */}
            {pausedSubs.length > 0 && (
               <div>
                  <h3 className="font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider text-sm mb-3">Paused / Cancelled</h3>
                  <div className="grid gap-2 opacity-60 hover:opacity-100 transition-opacity">
                     {pausedSubs.map(sub => (
                        <div key={sub.id} className="bg-[var(--color-bg-elevated)] p-3 rounded-lg flex items-center justify-between border border-[var(--color-border)]">
                           <div className="flex items-center gap-3">
                              <span className="line-through text-sm">{sub.name}</span>
                              <span className="text-xs text-[var(--color-text-secondary)]">{formatCurrency(sub.amount)}/{sub.billing_cycle.replace('ly', '')}</span>
                           </div>
                           <div className="flex items-center gap-2">
                              <button onClick={() => updateSubscriptionStatus(sub.id, true)} className="text-[var(--color-success)] hover:bg-[var(--color-success-bg)] p-1 rounded-md" title="Reactivate">
                                 <Power size={14} />
                              </button>
                              <button onClick={() => deleteSubscription(sub.id)} className="text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)] p-1 rounded-md" title="Delete">
                                 <Trash2 size={14} />
                              </button>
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

      <SubscriptionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
};

export default SubscriptionsPage;
