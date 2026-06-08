import { motion } from 'framer-motion';
import { Activity, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import useAnalyticsStore from '../../stores/analyticsStore';

const FinancialHealthScore = () => {
  const { calculateHealthScore } = useAnalyticsStore();
  const health = calculateHealthScore();

  // Determine colors based on grade
  const getColor = (grade) => {
    switch (grade) {
      case 'A': return 'var(--color-success)';
      case 'B': return 'var(--color-info)';
      case 'C': return 'var(--color-warning)';
      default: return 'var(--color-danger)';
    }
  };

  const color = getColor(health.grade);

  return (
    <div className="glass-card p-6 border-t-4" style={{ borderTopColor: color }}>
      <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
        
        {/* Score Circle */}
        <div className="relative flex-shrink-0 w-32 h-32 flex items-center justify-center">
           {/* SVG Circle Progress */}
           <svg className="absolute inset-0 w-full h-full -rotate-90">
             <circle 
               cx="64" cy="64" r="56" 
               fill="none" 
               stroke="var(--color-bg-elevated)" 
               strokeWidth="12" 
             />
             <motion.circle 
               cx="64" cy="64" r="56" 
               fill="none" 
               stroke={color} 
               strokeWidth="12" 
               strokeLinecap="round"
               strokeDasharray="351.86" /* 2 * PI * 56 */
               initial={{ strokeDashoffset: 351.86 }}
               animate={{ strokeDashoffset: 351.86 - (351.86 * (health.score / health.maxScore)) }}
               transition={{ duration: 1.5, ease: "easeOut" }}
             />
           </svg>
           <div className="text-center z-10 flex flex-col items-center">
             <span className="font-display text-4xl font-bold leading-none" style={{ color }}>{health.score}</span>
             <span className="text-xs text-[var(--color-text-secondary)] font-medium">/ {health.maxScore}</span>
           </div>
        </div>

        {/* Info & Feedback */}
        <div className="flex-1 flex flex-col w-full">
           <div className="flex items-center justify-between mb-2">
              <h3 className="font-display font-semibold text-lg flex items-center gap-2">
                 <Activity size={18} style={{ color }} /> Health Score: Grade {health.grade}
              </h3>
           </div>
           
           <p className="text-sm text-[var(--color-text-secondary)] mb-4">
              {health.grade === 'A' ? "Excellent! You are mastering your finances." :
               health.grade === 'B' ? "Good job! You're on the right track." :
               health.grade === 'C' ? "Fair. There is room for improvement." :
               "Needs Attention. Let's fix some leaks in your budget."}
           </p>

           <div className="flex flex-col gap-2">
              {health.feedback.length > 0 ? (
                 health.feedback.map((tip, i) => (
                    <div key={i} className="flex items-start gap-2 bg-[var(--color-bg-elevated)] p-3 rounded-lg text-xs">
                       <Info size={14} className="text-[var(--color-info)] flex-shrink-0 mt-0.5" />
                       <span>{tip}</span>
                    </div>
                 ))
              ) : (
                 <div className="flex items-start gap-2 bg-[var(--color-success-bg)] p-3 rounded-lg text-xs text-[var(--color-success)]">
                    <CheckCircle size={14} className="flex-shrink-0 mt-0.5" />
                    <span>You're doing great! Keep following your budget and saving goals.</span>
                 </div>
              )}
           </div>
        </div>

      </div>
    </div>
  );
};

export default FinancialHealthScore;
