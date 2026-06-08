import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';
import useGamificationStore from '../../stores/gamificationStore';
import useAuthStore from '../../stores/authStore';

const SpendingStreakBadge = () => {
  const { spendingStreak, bestSpendingStreak } = useGamificationStore();
  const { profile } = useAuthStore();

  const income = Number(profile?.monthly_income || 0);
  const fixedExpenses = income * 0.4; 
  const dailyLimit = (income - fixedExpenses) / 30;

  return (
    <motion.div 
      className="flex items-center gap-2 bg-[#1E2330]/40 backdrop-blur-md border border-[var(--color-accent)]/20 px-3 py-1.5 rounded-full cursor-help group relative"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      title={`Stay under R${dailyLimit.toFixed(0)} today to keep your streak!`}
    >
      <Flame className={spendingStreak > 0 ? "text-orange-500" : "text-gray-500"} size={16} />
      <span className="font-bold text-sm font-mono tracking-wide">
        {spendingStreak} <span className="opacity-60 text-xs">STREAK</span>
      </span>

      {/* Tooltip on Hover */}
      <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-48 bg-[#1E2330] border border-[#1E2330]/10 p-3 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 pointer-events-none text-center">
        <p className="text-xs text-[var(--color-text-secondary)] mb-1">Daily Limit to Keep Streak:</p>
        <p className="font-bold text-[var(--color-accent)] font-mono text-lg">R{dailyLimit.toFixed(0)}</p>
        {bestSpendingStreak > 0 && (
          <p className="text-xs mt-2 opacity-60">Best: {bestSpendingStreak} days</p>
        )}
      </div>
    </motion.div>
  );
};

export default SpendingStreakBadge;
