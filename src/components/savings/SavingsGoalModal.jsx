import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lock, Unlock, Calendar, Image as ImageIcon, Trash2 } from 'lucide-react';
import useSavingsStore from '../../stores/savingsStore';
import toast from 'react-hot-toast';

const EMOJI_OPTIONS = ['💰', '🚗', '✈️', '🏠', '🎓', '💍', '💻', '🎸', '🎮', '🎉', '🐷', '🚑'];

const SavingsGoalModal = ({ isOpen, onClose, existingGoal = null }) => {
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [emojiIcon, setEmojiIcon] = useState('💰');
  const [isLocked, setIsLocked] = useState(false);
  const [lockDate, setLockDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { addGoal, updateGoal, deleteGoal } = useSavingsStore();

  useEffect(() => {
    if (isOpen) {
      if (existingGoal) {
        setName(existingGoal.name);
        setTargetAmount(existingGoal.target_amount.toString());
        setTargetDate(existingGoal.target_date || '');
        setEmojiIcon(existingGoal.emoji || '💰');
        setIsLocked(existingGoal.is_locked || false);
        setLockDate(existingGoal.lock_until || '');
      } else {
        setName('');
        setTargetAmount('');
        setTargetDate('');
        setEmojiIcon('💰');
        setIsLocked(false);
        setLockDate('');
      }
    }
  }, [isOpen, existingGoal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !targetAmount || parseFloat(targetAmount) <= 0) {
      toast.error('Please enter a valid name and target amount');
      return;
    }
    
    if (isLocked && !lockDate) {
      toast.error('Please select a date to lock the goal until');
      return;
    }

    setIsSubmitting(true);
    
    const goalData = {
      name,
      target_amount: parseFloat(targetAmount),
      target_date: targetDate || null,
      emoji: emojiIcon,
      is_locked: isLocked,
      lock_until: isLocked ? lockDate : null
    };

    let error = null;
    if (existingGoal) {
      const result = await updateGoal(existingGoal.id, goalData);
      error = result.error;
    } else {
      const result = await addGoal(goalData);
      error = result.error;
    }

    setIsSubmitting(false);

    if (error) {
      toast.error(error);
    } else {
      toast.success(existingGoal ? 'Goal updated! 🎯' : 'Goal created! 🎉');
      onClose();
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this savings goal? This will also remove any tracking of its contributions.')) {
      setIsSubmitting(true);
      const { error } = await deleteGoal(existingGoal.id);
      setIsSubmitting(false);
      
      if (error) {
        toast.error('Failed to delete goal');
      } else {
        toast.success('Savings goal deleted');
        onClose();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-4 sm:p-0">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />
        
        <motion.div
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="glass-card w-full max-w-md relative z-10 overflow-hidden flex flex-col max-h-[90vh]"
          style={{ background: 'var(--color-bg-card)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-[var(--color-border)]">
            <h2 className="text-lg font-bold font-display">{existingGoal ? 'Edit Goal' : 'New Savings Goal'}</h2>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-[var(--color-bg-elevated)] transition-colors">
              <X size={20} className="text-[var(--color-text-secondary)]" />
            </button>
          </div>

          <div className="overflow-y-auto p-4 flex-1">
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              
              {/* Emoji & Name */}
              <div className="flex gap-3 items-end">
                 <div className="flex flex-col gap-1 w-20 flex-shrink-0">
                    <label className="input-label text-xs">Icon</label>
                    <div className="relative group cursor-pointer h-[46px]">
                       <select 
                         className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                         value={emojiIcon}
                         onChange={(e) => setEmojiIcon(e.target.value)}
                       >
                          {EMOJI_OPTIONS.map(e => <option key={e} value={e}>{e}</option>)}
                       </select>
                       <div className="w-full h-full bg-[var(--color-bg-input)] border border-[var(--color-border)] rounded-md flex items-center justify-center text-2xl group-hover:border-[var(--color-accent)] transition-colors">
                          {emojiIcon}
                       </div>
                    </div>
                 </div>
                 
                 <div className="flex-col gap-1 flex-1">
                    <label className="input-label">Goal Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input"
                      placeholder="e.g. New Laptop"
                      required
                    />
                 </div>
              </div>

              {/* Target Amount */}
              <div className="flex flex-col gap-1">
                <label className="input-label">Target Amount</label>
                <div className="flex items-center gap-2 border border-[var(--color-border)] bg-[var(--color-bg-input)] rounded-md px-3 py-2 focus-within:border-[var(--color-accent)] transition-colors">
                  <span className="text-[var(--color-text-secondary)] font-bold">R</span>
                  <input
                    type="number"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    className="bg-transparent w-full focus:outline-none text-lg font-display"
                    placeholder="0.00"
                    step="10"
                    min="1"
                    required
                  />
                </div>
              </div>

              {/* Target Date */}
              <div className="flex flex-col gap-1">
                <label className="input-label flex items-center gap-2"><Calendar size={14} /> Target Date (Optional)</label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="input text-sm"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              {/* Anti-Temptation Lock */}
              <div className={`p-4 rounded-xl border transition-colors ${isLocked ? 'bg-[var(--color-danger-bg)] border-[var(--color-danger)]' : 'bg-[var(--color-bg-elevated)] border-[var(--color-border)]'}`}>
                 <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                       <h4 className={`text-sm font-bold flex items-center gap-2 ${isLocked ? 'text-[var(--color-danger)]' : ''}`}>
                          {isLocked ? <Lock size={16} /> : <Unlock size={16} />} 
                          Anti-Temptation Lock
                       </h4>
                       <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                          Lock withdrawals until a specific date. You can add money, but you can't take it out.
                       </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer flex-shrink-0 mt-1">
                      <input type="checkbox" className="sr-only peer" checked={isLocked} onChange={(e) => setIsLocked(e.target.checked)} />
                      <div className="w-11 h-6 bg-[var(--color-bg-tertiary)] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--color-danger)]"></div>
                    </label>
                 </div>
                 
                 <AnimatePresence>
                    {isLocked && (
                       <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                       >
                          <input
                            type="date"
                            value={lockDate}
                            onChange={(e) => setLockDate(e.target.value)}
                            className="input w-full text-sm mt-2"
                            min={new Date().toISOString().split('T')[0]}
                            required={isLocked}
                          />
                       </motion.div>
                    )}
                 </AnimatePresence>
              </div>

            </form>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-bg-card)] flex gap-3">
            {existingGoal && (
               <button
                 type="button"
                 onClick={handleDelete}
                 disabled={isSubmitting}
                 className="btn btn-secondary border border-[var(--color-danger)] text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)] hover:text-white px-4"
               >
                 <Trash2 size={20} />
               </button>
            )}
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !name || !targetAmount}
              className="btn btn-primary flex-1 btn-lg"
            >
              {isSubmitting ? 'Saving...' : existingGoal ? 'Update Goal' : 'Create Goal'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default SavingsGoalModal;
