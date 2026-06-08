import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, ArrowLeftRight, Calendar, Camera, Trash2 } from 'lucide-react';
import { ALL_CATEGORIES, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../lib/constants';
import useTransactionStore from '../../stores/transactionStore';
import toast from 'react-hot-toast';

const TransactionModal = ({ isOpen, onClose, initialType = 'expense', existingTransaction = null }) => {
  const [type, setType] = useState(initialType);
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [enableRoundUp, setEnableRoundUp] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { addTransaction, updateTransaction, deleteTransaction } = useTransactionStore();

  useEffect(() => {
    if (isOpen) {
      if (existingTransaction) {
        setType(existingTransaction.type);
        setAmount(existingTransaction.amount.toString());
        setCategoryId(existingTransaction.category);
        setNote(existingTransaction.note || '');
        setDate(existingTransaction.date);
        setEnableRoundUp(false); // Can't enable round up when editing
      } else {
        setType(initialType);
        setAmount('');
        setCategoryId('');
        setNote('');
        setDate(new Date().toISOString().split('T')[0]);
        setEnableRoundUp(false);
      }
    }
  }, [isOpen, initialType, existingTransaction]);

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : type === 'income' ? INCOME_CATEGORIES : ALL_CATEGORIES;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    if (!categoryId) {
      toast.error('Please select a category');
      return;
    }

    setIsSubmitting(true);
    let error = null;
    
    if (existingTransaction) {
       const result = await updateTransaction(existingTransaction.id, {
         amount: parseFloat(amount),
         type,
         category: categoryId,
         note,
         date,
       });
       error = result.error;
    } else {
       const result = await addTransaction({
         amount: parseFloat(amount),
         type,
         category: categoryId,
         note,
         date,
         enableRoundUp: type === 'expense' ? enableRoundUp : false,
       });
       error = result.error;
    }

    setIsSubmitting(false);

    if (error) {
      toast.error(existingTransaction ? 'Failed to update transaction' : 'Failed to add transaction');
    } else {
      toast.success(existingTransaction ? 'Transaction updated! ✨' : 'Transaction added! 🎉');
      onClose();
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      setIsSubmitting(true);
      const { error } = await deleteTransaction(existingTransaction.id);
      setIsSubmitting(false);
      
      if (error) {
        toast.error('Failed to delete transaction');
      } else {
        toast.success('Transaction deleted');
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
            <h2 className="text-lg font-bold font-display">{existingTransaction ? 'Edit Transaction' : 'New Transaction'}</h2>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-[var(--color-bg-elevated)] transition-colors">
              <X size={20} className="text-[var(--color-text-secondary)]" />
            </button>
          </div>

          <div className="overflow-y-auto p-4 flex-1">
            {/* Type Selector */}
            <div className="flex bg-[var(--color-bg-input)] p-1 rounded-lg mb-6">
              <button
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-2 ${type === 'expense' ? 'bg-[var(--color-bg-elevated)] shadow-sm text-white' : 'text-[var(--color-text-secondary)]'}`}
                onClick={() => { setType('expense'); setCategoryId(''); }}
              >
                <Minus size={16} className={type === 'expense' ? 'text-[var(--color-danger)]' : ''} /> Expense
              </button>
              <button
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-2 ${type === 'income' ? 'bg-[var(--color-bg-elevated)] shadow-sm text-white' : 'text-[var(--color-text-secondary)]'}`}
                onClick={() => { setType('income'); setCategoryId(''); }}
              >
                <Plus size={16} className={type === 'income' ? 'text-[var(--color-success)]' : ''} /> Income
              </button>
              <button
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-2 ${type === 'transfer' ? 'bg-[var(--color-bg-elevated)] shadow-sm text-white' : 'text-[var(--color-text-secondary)]'}`}
                onClick={() => { setType('transfer'); setCategoryId(''); }}
              >
                <ArrowLeftRight size={16} className={type === 'transfer' ? 'text-[var(--color-info)]' : ''} /> Transfer
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* Amount */}
              <div className="flex flex-col items-center justify-center py-4">
                <span className="text-[var(--color-text-secondary)] text-sm mb-2">Amount</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-[var(--color-text-secondary)]">R</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="bg-transparent text-5xl font-display font-bold text-center w-full focus:outline-none placeholder-[var(--color-text-muted)]"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    autoFocus
                  />
                </div>
              </div>

              {/* Category Grid */}
              <div>
                <span className="text-[var(--color-text-secondary)] text-xs font-semibold uppercase tracking-wider mb-2 block">Category</span>
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryId(cat.id)}
                      className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${categoryId === cat.id ? 'bg-[var(--color-bg-elevated)] border border-[var(--color-accent)] shadow-[var(--shadow-glow)]' : 'hover:bg-[var(--color-bg-elevated)] border border-transparent'}`}
                    >
                      <span className="text-2xl mb-1">{cat.emoji}</span>
                      <span className="text-[0.65rem] text-center text-[var(--color-text-secondary)] leading-tight">{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Date */}
                <div className="input-group">
                  <label className="input-label flex items-center gap-2">
                    <Calendar size={14} /> Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="input"
                    max={new Date().toISOString().split('T')[0]}
                  />
                </div>

                {/* Note */}
                <div className="input-group">
                  <label className="input-label">Note (Optional)</label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="input"
                    placeholder="What was this for?"
                  />
                </div>
              </div>

              {/* Round Up Toggle (Only for Expense and New Transactions) */}
              {!existingTransaction && type === 'expense' && amount && parseFloat(amount) > 0 && (
                <div className="flex items-center justify-between p-3 bg-[var(--color-bg-elevated)] rounded-lg border border-[var(--color-border)]">
                  <div>
                    <h4 className="text-sm font-semibold">Spare Change Round-Up</h4>
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      Save R{(Math.ceil(parseFloat(amount) / 10) * 10 - parseFloat(amount)).toFixed(2)} to your jar
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={enableRoundUp} onChange={(e) => setEnableRoundUp(e.target.checked)} />
                    <div className="w-11 h-6 bg-[var(--color-bg-tertiary)] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--color-accent)]"></div>
                  </label>
                </div>
              )}
            </form>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-bg-card)] flex gap-3">
            {existingTransaction && (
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
              disabled={isSubmitting || !amount || !categoryId}
              className="btn btn-primary flex-1 btn-lg"
            >
              {isSubmitting ? 'Saving...' : existingTransaction ? 'Update Transaction' : 'Save Transaction'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default TransactionModal;
