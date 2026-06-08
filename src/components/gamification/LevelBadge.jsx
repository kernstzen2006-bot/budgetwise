import React from 'react';
import useGamificationStore from '../../stores/gamificationStore';
import { motion } from 'framer-motion';
import { Shield, Sparkles } from 'lucide-react';

const getRankImage = (title) => {
  switch(title) {
    case 'Broke Student': return '/images/rankings/broke_student.jpg';
    case 'Budget Apprentice': return '/images/rankings/budget_apprentice.jpg';
    case 'Rand Ranger': return '/images/rankings/rand_ranger.jpg';
    case 'Savings Soldier': return '/images/rankings/savings_soldier.jpg';
    case 'Money Mogul': return '/images/rankings/money_mogul.jpg';
    case 'Financial Legend': return '/images/rankings/money_mogul.jpg';
    default: return null;
  }
};

const LevelBadge = () => {
  const { xp, levelTitle, xpProgress, nextLevelXP, loading } = useGamificationStore();

  if (loading) return <div className="h-20 animate-pulse bg-white/5 rounded-2xl mb-6"></div>;

  const rankImage = getRankImage(levelTitle);

  return (
    <div className="bg-gradient-to-r from-blue-900/40 to-indigo-900/40 border border-blue-500/20 rounded-2xl p-4 mb-6 backdrop-blur-sm relative overflow-hidden group">
      {/* Background glow */}
      <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-blue-500/20 blur-3xl rounded-full group-hover:bg-blue-400/30 transition-colors duration-500 pointer-events-none" />
      
      <div className="flex items-center justify-between mb-3 relative z-10">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 border-blue-400 shadow-[0_0_20px_rgba(96,165,250,0.5)] flex-shrink-0 flex items-center justify-center bg-black/50">
            {rankImage ? (
              <img src={rankImage} alt={levelTitle} className="w-full h-full object-cover transform transition-transform group-hover:scale-110 duration-500" />
            ) : (
              <Shield size={24} className="text-white" />
            )}
          </div>
          <div>
            <div className="text-xs text-blue-200 font-medium tracking-wide uppercase flex items-center gap-1">
              Current Rank <Sparkles size={10} className="text-blue-300" />
            </div>
            <div className="text-lg sm:text-xl font-bold text-white leading-tight">{levelTitle}</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-blue-200 drop-shadow-sm">
            {xp} <span className="text-sm font-medium text-blue-300">XP</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="relative z-10">
        <div className="flex justify-between text-xs text-blue-200 mb-1 font-medium">
          <span>Progress to next rank</span>
          <span>{nextLevelXP} XP</span>
        </div>
        <div className="h-2.5 w-full bg-slate-800/80 rounded-full overflow-hidden border border-white/5 shadow-inner">
          <motion.div 
            className="h-full bg-gradient-to-r from-blue-500 via-indigo-400 to-brand-primary relative"
            initial={{ width: 0 }}
            animate={{ width: `${xpProgress}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            {/* Shimmer effect on progress bar */}
            <div className="absolute top-0 left-0 right-0 bottom-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default LevelBadge;
