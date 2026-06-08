import { useMemo } from 'react';
import useNoSpendStore from '../../stores/noSpendStore';
import useTransactionStore from '../../stores/transactionStore';
import { subDays, format, isSameDay } from 'date-fns';

const NoSpendHeatmap = ({ days = 90 }) => {
  const { noSpendDays } = useNoSpendStore();
  const { transactions } = useTransactionStore();

  const calendarData = useMemo(() => {
    const data = [];
    const today = new Date();
    
    // Group expenses by date to determine colors
    const expensesByDate = {};
    transactions.forEach(t => {
      if (t.type === 'expense') {
        const d = t.date;
        expensesByDate[d] = (expensesByDate[d] || 0) + Number(t.amount);
      }
    });

    for (let i = days - 1; i >= 0; i--) {
      const d = subDays(today, i);
      const dateStr = format(d, 'yyyy-MM-dd');
      
      const isNoSpend = noSpendDays.some(nsd => nsd.date === dateStr);
      const expenseAmount = expensesByDate[dateStr] || 0;
      
      let intensity = 0; // 0: No data/Dark grey
      
      if (isNoSpend || expenseAmount === 0) {
        // Assume if it's in the past and expenseAmount === 0, it might be a no-spend day
        // Wait, if there's no data at all, it's dark grey. 
        // If explicitly marked as no-spend, it's electric green.
        if (isNoSpend) {
          intensity = 4; // Electric Green
        } else if (expensesByDate[dateStr] !== undefined) {
          // Has transactions but expense is 0 -> it's a zero spend day implicitly
          intensity = 4;
        } else {
          intensity = 0; // No data logged
        }
      } else {
        // Has expenses
        if (expenseAmount < 100) {
          intensity = 3; // Light green
        } else if (expenseAmount < 500) {
          intensity = 2; // Medium green
        } else {
          intensity = 1; // High spend (maybe dark green/other color)
        }
      }

      data.push({
        date: dateStr,
        intensity
      });
    }
    
    return data;
  }, [noSpendDays, transactions, days]);

  const getColor = (intensity) => {
    switch(intensity) {
      case 4: return 'bg-[var(--color-accent)]'; // #00E676 Electric green
      case 3: return 'bg-[#34D399]'; // Light green
      case 2: return 'bg-[#059669]'; // Medium green
      case 1: return 'bg-[#064E3B]'; // Dark green (High spend)
      case 0: 
      default: return 'bg-[#1E2330]'; // Dark grey / no data
    }
  };

  return (
    <div className="glass-card p-5 mt-5 overflow-x-auto">
      <h3 className="font-semibold mb-4">Activity Heatmap</h3>
      <div className="flex gap-1" style={{ width: 'max-content' }}>
        {/* We can group by columns (weeks) for a true github style, 
            but for simplicity, we wrap flex blocks */}
        <div className="flex flex-wrap gap-1 max-w-[800px]">
          {calendarData.map((day, idx) => (
            <div 
              key={idx}
              title={`${day.date} - ${day.intensity === 4 ? 'No Spend!' : 'Activity'}`}
              className={`w-3 h-3 sm:w-4 sm:h-4 rounded-sm ${getColor(day.intensity)} transition-colors hover:ring-2 ring-white/50 cursor-pointer`}
            />
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2 mt-4 text-xs text-[var(--color-text-secondary)]">
         <span>Less</span>
         <div className="w-3 h-3 rounded-sm bg-[#1E2330]"></div>
         <div className="w-3 h-3 rounded-sm bg-[#064E3B]"></div>
         <div className="w-3 h-3 rounded-sm bg-[#059669]"></div>
         <div className="w-3 h-3 rounded-sm bg-[#34D399]"></div>
         <div className="w-3 h-3 rounded-sm bg-[var(--color-accent)]"></div>
         <span>More (No-Spend)</span>
      </div>
    </div>
  );
};

export default NoSpendHeatmap;
