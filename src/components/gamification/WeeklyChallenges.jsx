import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Clock } from 'lucide-react';
import useChallengeStore from '../../stores/challengeStore';
import ChallengeCard from './ChallengeCard';
import { differenceInDays, endOfWeek } from 'date-fns';

const WeeklyChallenges = () => {
  const { challenges, fetchChallenges, loading } = useChallengeStore();
  const [daysRemaining, setDaysRemaining] = useState(0);

  useEffect(() => {
    fetchChallenges();

    // Calculate days remaining in the week
    const today = new Date();
    const endOfCurrentWeek = endOfWeek(today, { weekStartsOn: 1 });
    const diff = differenceInDays(endOfCurrentWeek, today);
    setDaysRemaining(diff >= 0 ? diff : 0);
  }, [fetchChallenges]);

  if (loading) {
    return (
      <div className="glass-card p-5 animate-pulse">
         <div className="h-6 w-48 bg-[var(--color-bg-elevated)] rounded mb-4"></div>
         <div className="space-y-3">
            <div className="h-24 bg-[var(--color-bg-elevated)] rounded-xl"></div>
            <div className="h-24 bg-[var(--color-bg-elevated)] rounded-xl"></div>
            <div className="h-24 bg-[var(--color-bg-elevated)] rounded-xl"></div>
         </div>
      </div>
    );
  }

  if (!challenges || challenges.length === 0) return null;

  return (
    <motion.div
      className="glass-card p-5 mt-5"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="font-semibold flex items-center gap-2 mb-1">
            <Trophy size={18} className="text-[var(--color-warning)]" /> Weekly Challenges
          </h3>
          <p className="text-xs text-[var(--color-text-secondary)]">Complete tasks to earn XP</p>
        </div>
        <div className="bg-[var(--color-bg-elevated)] border border-[var(--color-border)] px-3 py-1 rounded-full flex items-center gap-1 text-xs text-[var(--color-text-secondary)]">
          <Clock size={12} /> {daysRemaining} days left
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {challenges.map((challenge) => (
          <ChallengeCard key={challenge.id} challenge={challenge} />
        ))}
      </div>
    </motion.div>
  );
};

export default WeeklyChallenges;
