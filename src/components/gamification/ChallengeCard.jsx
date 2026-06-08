import { motion } from 'framer-motion';
import { CheckCircle2, Target, Award } from 'lucide-react';

const ChallengeCard = ({ challenge }) => {
  const { challenge_type, current_value, target_value, completed, xp_reward } = challenge;

  // Determine descriptions based on type
  let description = '';
  let name = '';
  
  switch (challenge_type) {
    case 'no_takeaways':
      name = 'No Takeaways';
      description = 'Spend R0 on takeaways this week';
      break;
    case 'save_extra':
      name = 'Save R50 Extra';
      description = 'Manually add R50 to a savings goal';
      break;
    case 'log_7_days':
      name = '7-Day Streak';
      description = 'Log your expenses for 7 days straight';
      break;
    case 'under_daily_avg':
      name = 'Beat the Average';
      description = 'Stay under your daily average spend for 5 days';
      break;
    case 'add_to_savings':
      name = 'Savings Boost';
      description = 'Add R100 to any savings goal';
      break;
    case 'no_entertainment':
      name = 'No Entertainment';
      description = 'No entertainment spending this week';
      break;
    case 'cook_at_home':
      name = 'Cook at Home';
      description = 'Cook at home every day this week';
      break;
    case 'low_non_essentials':
      name = 'Low Non-Essentials';
      description = 'Spend less than R200 on non-essentials';
      break;
    default:
      name = 'Weekly Challenge';
      description = 'Complete this challenge to earn XP';
  }

  // Calculate progress percentage
  const percent = target_value > 0 
    ? Math.min((Number(current_value) / Number(target_value)) * 100, 100) 
    : 100;

  return (
    <motion.div 
      className={`glass-card p-4 relative overflow-hidden transition-all ${completed ? 'border-[var(--color-success)] bg-[var(--color-bg-card)]/40' : 'border-[var(--color-border)]'}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
    >
      {completed && (
         <div className="absolute top-0 right-0 p-3 flex items-center gap-1 text-[var(--color-success)] font-semibold text-xs">
            <CheckCircle2 size={16} /> Claimed
         </div>
      )}

      <div className="flex gap-3 items-start">
         <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${completed ? 'bg-[var(--color-success)] text-[#0F1117]' : 'bg-[var(--color-bg-elevated)] text-[var(--color-accent)]'}`}>
            <Target size={20} />
         </div>
         <div className="flex-1 pr-16">
            <h4 className="font-semibold text-sm mb-1">{name}</h4>
            <p className="text-xs text-[var(--color-text-secondary)] mb-3 leading-relaxed">
               {description}
            </p>
         </div>
      </div>

      <div className="mt-2">
         <div className="flex justify-between items-end mb-1">
            <span className="text-[10px] uppercase font-bold text-[var(--color-text-tertiary)] flex items-center gap-1">
               <Award size={12} className="text-[var(--color-warning)]" /> +{xp_reward} XP
            </span>
            <span className="text-xs font-medium text-[var(--color-text-secondary)]">
               {Math.floor(current_value)} / {target_value}
            </span>
         </div>
         <div className="h-1.5 w-full bg-[var(--color-bg-elevated)] rounded-full overflow-hidden">
            <motion.div 
               className={`h-full rounded-full ${completed ? 'bg-[var(--color-success)]' : 'bg-[var(--color-accent)]'}`}
               initial={{ width: 0 }}
               animate={{ width: `${percent}%` }}
               transition={{ duration: 1, ease: 'easeOut' }}
            />
         </div>
      </div>
    </motion.div>
  );
};

export default ChallengeCard;
