import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Filter, Search, ArrowDownRight, ArrowUpRight, ArrowRightLeft } from 'lucide-react';
import useTransactionStore from '../stores/transactionStore';
import { formatCurrency, formatTransactionDate } from '../lib/formatters';
import { getCategoryById } from '../lib/constants';
import TransactionModal from '../components/transactions/TransactionModal';

const TransactionsPage = () => {
  const {
    loading,
    filters,
    fetchTransactions,
    getFilteredTransactions,
    setFilter,
  } = useTransactionStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  useEffect(() => {
    fetchTransactions();
    // Subscribe to changes here if needed, or do it in App.jsx
  }, [fetchTransactions]);

  const transactions = getFilteredTransactions();

  // Group transactions by date
  const groupedTransactions = transactions.reduce((acc, t) => {
    const dateStr = t.date;
    if (!acc[dateStr]) acc[dateStr] = [];
    acc[dateStr].push(t);
    return acc;
  }, {});

  const dates = Object.keys(groupedTransactions).sort((a, b) => new Date(b) - new Date(a));

  return (
    <div className="page-container flex flex-col min-h-0 pb-24 sm:pb-8">
      <div className="page-header flex justify-between items-end flex-shrink-0">
        <div>
          <h1 className="page-title">Transactions</h1>
          <p className="page-subtitle">Track every rand coming in and going out.</p>
        </div>
        <button className="btn btn-primary btn-sm hide-mobile" onClick={() => { setSelectedTransaction(null); setIsModalOpen(true); }}>
          <Plus size={16} /> New Transaction
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6 flex-shrink-0">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)]" />
          <input
            type="text"
            placeholder="Search notes or categories..."
            className="input input-has-icon w-full"
            value={filters.search}
            onChange={(e) => setFilter('search', e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          <select
            className="input py-2 px-3 text-sm min-w-[120px]"
            value={filters.type}
            onChange={(e) => setFilter('type', e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="expense">Expenses</option>
            <option value="income">Income</option>
            <option value="transfer">Transfers</option>
          </select>
          <select
            className="input py-2 px-3 text-sm min-w-[120px]"
            value={filters.dateRange}
            onChange={(e) => setFilter('dateRange', e.target.value)}
          >
            <option value="all">All Time</option>
            <option value="month">This Month</option>
            <option value="week">This Week</option>
          </select>
        </div>
      </div>

      {/* Transaction List */}
      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar pb-20 sm:pb-0">
        {loading && transactions.length === 0 ? (
          <div className="flex flex-col gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="skeleton h-16 w-full"></div>
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="glass-card p-12 text-center flex flex-col items-center justify-center">
            <div className="text-4xl mb-4">👻</div>
            <h3 className="font-display text-lg font-semibold mb-2">No transactions found</h3>
            <p className="text-[var(--color-text-secondary)] text-sm mb-6">You haven't added any transactions for this period yet.</p>
            <button className="btn btn-primary" onClick={() => { setSelectedTransaction(null); setIsModalOpen(true); }}>
              Add Your First Transaction
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {dates.map((date) => (
              <div key={date}>
                <h3 className="text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider mb-3 sticky top-0 bg-[var(--color-bg-primary)] py-1 z-10">
                  {formatTransactionDate(date)}
                </h3>
                <div className="flex flex-col gap-2">
                  {groupedTransactions[date].map((t, i) => {
                    const cat = getCategoryById(t.category);
                    return (
                      <motion.div
                        key={t.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="glass-card-static p-3 flex items-center justify-between hover:bg-[var(--color-bg-card-hover)] transition-colors cursor-pointer group"
                        onClick={() => { setSelectedTransaction(t); setIsModalOpen(true); }}
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0"
                            style={{ backgroundColor: `${cat.color}20` }}
                          >
                            {cat.emoji}
                          </div>
                          <div className="overflow-hidden">
                            <p className="font-semibold text-[var(--color-text-primary)] text-sm truncate">{cat.label}</p>
                            {t.note && (
                              <p className="text-[0.75rem] text-[var(--color-text-secondary)] truncate">{t.note}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-col items-end flex-shrink-0 ml-2">
                          <p className={`font-semibold font-display text-sm ${t.type === 'expense' ? 'text-[var(--color-text-primary)]' : t.type === 'income' ? 'text-[var(--color-success)]' : 'text-[var(--color-text-secondary)]'}`}>
                            {t.type === 'expense' ? '-' : t.type === 'income' ? '+' : ''}{formatCurrency(t.amount)}
                          </p>
                          <div className="flex items-center gap-1 opacity-60">
                            {t.type === 'expense' ? <ArrowDownRight size={12} className="text-[var(--color-danger)]" /> :
                             t.type === 'income' ? <ArrowUpRight size={12} className="text-[var(--color-success)]" /> :
                             <ArrowRightLeft size={12} className="text-[var(--color-info)]" />}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating Action Button (Mobile) */}
      <button
        className="fixed bottom-[calc(var(--bottom-nav-height)+16px)] right-4 w-14 h-14 bg-[var(--color-accent)] text-[var(--color-text-inverse)] rounded-full flex items-center justify-center shadow-lg shadow-[var(--color-accent-glow)] hide-desktop z-40"
        onClick={() => { setSelectedTransaction(null); setIsModalOpen(true); }}
      >
        <Plus size={24} />
      </button>

      {/* Modal */}
      {isModalOpen && (
        <TransactionModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          existingTransaction={selectedTransaction}
        />
      )}
    </div>
  );
};

export default TransactionsPage;
