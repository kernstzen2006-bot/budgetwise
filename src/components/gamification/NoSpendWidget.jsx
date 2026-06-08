import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Star, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import useNoSpendStore from '../../stores/noSpendStore';

const NoSpendWidget = () => {
  const { currentStreak, personalBest, fetchNoSpendDays, markNoSpendDay, noSpendDays } = useNoSpendStore();
  const [markedToday, setMarkedToday] = useState(false);

  useEffect(() => {
    fetchNoSpendDays();
  }, [fetchNoSpendDays]);

  useEffect(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const isMarked = noSpendDays.some(d => d.date === todayStr);
    setMarkedToday(isMarked);
  }, [noSpendDays]);

  const handleMarkToday = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    markNoSpendDay(todayStr);
  };

  return (
    <motion.div 
      className="glass-card p-5 mt-5"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h3 className="font-semibold flex items-center gap-2">
              <Flame size={18} className="text-[var(--color-accent)]" /> No-Spend Streak
            </h3>
            <Link to="/no-spend" className="text-xs font-semibold text-[var(--color-accent)] hover:underline">
              View Calendar →
            </Link>
          </div>
          <p className="text-xs text-[var(--color-text-secondary)]">Save more by spending R0 today!</p>
        </div>

        <div className="flex gap-4">
          <div className="text-center">
            <div className="text-xs text-[var(--color-text-tertiary)] uppercase font-bold tracking-wider mb-1">Current</div>
            <div className="text-2xl font-bold flex items-center justify-center gap-1 text-[var(--color-accent)]">
              {currentStreak} <Flame size={20} />
            </div>
          </div>
          <div className="w-px bg-[var(--color-border)]"></div>
          <div className="text-center">
            <div className="text-xs text-[var(--color-text-tertiary)] uppercase font-bold tracking-wider mb-1">Best</div>
            <div className="text-2xl font-bold flex items-center justify-center gap-1 text-[var(--color-warning)]">
              {personalBest} <Star size={20} />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5">
        {!markedToday ? (
          <button 
            onClick={handleMarkToday}
            className="w-full py-3 bg-[var(--color-bg-elevated)] hover:bg-[var(--color-accent)]/20 border border-[var(--color-accent)]/30 rounded-xl transition-all flex items-center justify-center gap-2 text-sm font-semibold text-[var(--color-accent)] group"
          >
            <Plus size={16} className="group-hover:scale-110 transition-transform" /> 
            Mark Today as No-Spend
          </button>
        ) : (
          <div className="w-full py-3 bg-[var(--color-success)]/10 border border-[var(--color-success)]/30 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold text-[var(--color-success)]">
            <Star size={16} /> 
            Today marked as No-Spend!
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default NoSpendWidget;
