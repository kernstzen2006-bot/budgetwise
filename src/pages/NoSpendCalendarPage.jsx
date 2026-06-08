import { motion } from 'framer-motion';
import { Flame, Calendar as CalendarIcon, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import NoSpendHeatmap from '../components/gamification/NoSpendHeatmap';
import useNoSpendStore from '../stores/noSpendStore';
import { useEffect } from 'react';

const NoSpendCalendarPage = () => {
  const { currentStreak, personalBest, fetchNoSpendDays } = useNoSpendStore();

  useEffect(() => {
    fetchNoSpendDays();
  }, [fetchNoSpendDays]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Link to="/" className="w-10 h-10 rounded-full bg-[var(--color-bg-elevated)] flex items-center justify-center hover:bg-[var(--color-border)] transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold font-syne flex items-center gap-2">
            <CalendarIcon className="text-[var(--color-accent)]" /> No-Spend Calendar
          </h1>
          <p className="text-[var(--color-text-secondary)]">Track your progress and build your streak.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <motion.div 
          className="glass-card p-6 flex flex-col items-center justify-center text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="w-16 h-16 rounded-full bg-[var(--color-accent)]/20 text-[var(--color-accent)] flex items-center justify-center mb-4">
            <Flame size={32} />
          </div>
          <div className="text-sm uppercase tracking-wider text-[var(--color-text-tertiary)] font-bold mb-1">Current Streak</div>
          <div className="text-4xl font-bold font-syne text-[var(--color-accent)]">{currentStreak} Days</div>
        </motion.div>

        <motion.div 
          className="glass-card p-6 flex flex-col items-center justify-center text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="w-16 h-16 rounded-full bg-[var(--color-warning)]/20 text-[var(--color-warning)] flex items-center justify-center mb-4">
            <Flame size={32} />
          </div>
          <div className="text-sm uppercase tracking-wider text-[var(--color-text-tertiary)] font-bold mb-1">Personal Best</div>
          <div className="text-4xl font-bold font-syne text-[var(--color-warning)]">{personalBest} Days</div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <NoSpendHeatmap days={365} />
      </motion.div>
    </div>
  );
};

export default NoSpendCalendarPage;
