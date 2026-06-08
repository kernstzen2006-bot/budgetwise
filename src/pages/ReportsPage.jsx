import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { Lightbulb, AlertCircle, CheckCircle, TrendingUp, PieChart as PieChartIcon } from 'lucide-react';
import useAnalyticsStore from '../stores/analyticsStore';
import useTransactionStore from '../stores/transactionStore';
import FinancialHealthScore from '../components/analytics/FinancialHealthScore';
import { formatCurrency } from '../lib/formatters';
import ReportCardModal from '../components/gamification/ReportCardModal';

const ReportsPage = () => {
  const { getMonthlySpendingData, getCategoryPieData, generateInsights } = useAnalyticsStore();
  const { fetchTransactions, loading } = useTransactionStore();

  const [mounted, setMounted] = useState(false);
  const [isReportCardOpen, setIsReportCardOpen] = useState(false);

  useEffect(() => {
    fetchTransactions().then(() => setMounted(true));
  }, [fetchTransactions]);

  if (loading || !mounted) {
     return (
        <div className="page-container flex flex-col min-h-screen">
           <div className="skeleton h-32 w-full mb-6"></div>
           <div className="skeleton h-64 w-full mb-6"></div>
           <div className="skeleton h-64 w-full"></div>
        </div>
     );
  }

  const barData = getMonthlySpendingData();
  const pieData = getCategoryPieData();
  const insights = generateInsights();

  // Custom Tooltip for Recharts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[var(--color-bg-elevated)] border border-[var(--color-border)] p-3 rounded-lg shadow-lg">
          <p className="font-semibold mb-2">{label}</p>
          {payload.map((entry, index) => (
             <p key={index} className="text-sm flex items-center justify-between gap-4">
                <span style={{ color: entry.color }}>{entry.name}:</span>
                <span className="font-mono">{formatCurrency(entry.value)}</span>
             </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="page-container flex flex-col min-h-screen pb-24 sm:pb-8">
      <div className="page-header flex justify-between items-end flex-shrink-0 mb-6">
        <div>
          <h1 className="page-title">Reports & Analytics</h1>
          <p className="page-subtitle">Understand your money and make smarter decisions.</p>
        </div>
        <button 
          onClick={() => setIsReportCardOpen(true)}
          className="btn-primary py-2 text-sm bg-[var(--color-bg-card)] border border-[var(--color-accent)] text-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-black transition-colors"
        >
          View Report Card
        </button>
      </div>

      <ReportCardModal isOpen={isReportCardOpen} onClose={() => setIsReportCardOpen(false)} />

      <div className="flex flex-col gap-6">
        
        {/* Health Score Component */}
        <FinancialHealthScore />

        {/* AI-like Insights */}
        <div>
           <h3 className="font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider text-sm mb-3 flex items-center gap-2">
              <Lightbulb size={16} className="text-[var(--color-warning)]" /> Smart Insights
           </h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {insights.map((insight, idx) => {
                 const Icon = insight.type === 'danger' ? AlertCircle : insight.type === 'success' ? CheckCircle : insight.type === 'warning' ? AlertCircle : Lightbulb;
                 const colorClass = insight.type === 'danger' ? 'text-[var(--color-danger)]' : 
                                  insight.type === 'success' ? 'text-[var(--color-success)]' : 
                                  insight.type === 'warning' ? 'text-[var(--color-warning)]' : 'text-[var(--color-info)]';
                 const bgClass = insight.type === 'danger' ? 'bg-[var(--color-danger-bg)] border-[var(--color-danger)]' : 
                               insight.type === 'success' ? 'bg-[var(--color-success-bg)] border-[var(--color-success)]' : 
                               insight.type === 'warning' ? 'bg-[var(--color-warning-bg)] border-[var(--color-warning)]' : 'bg-[var(--color-info-bg)] border-[var(--color-info)]';

                 return (
                    <motion.div 
                       key={idx}
                       initial={{ opacity: 0, y: 10 }}
                       animate={{ opacity: 1, y: 0 }}
                       transition={{ delay: idx * 0.1 }}
                       className={`p-4 rounded-xl border flex items-start gap-3 ${bgClass}`}
                    >
                       <Icon size={18} className={`${colorClass} mt-0.5 flex-shrink-0`} />
                       <p className="text-sm font-medium text-[var(--color-text-primary)]">{insight.text}</p>
                    </motion.div>
                 );
              })}
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           {/* 6-Month Income vs Expense Bar Chart */}
           <div className="glass-card p-5 flex flex-col">
              <h3 className="font-display font-semibold text-lg mb-6 flex items-center gap-2">
                 <TrendingUp size={18} className="text-[var(--color-accent)]" /> Income vs Expenses (6 Months)
              </h3>
              <div className="flex-1 min-h-[300px] w-full min-w-0 overflow-hidden">
                 <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                     <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                     <XAxis dataKey="name" stroke="var(--color-text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
                     <YAxis stroke="var(--color-text-secondary)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `R${val/1000}k`} />
                     <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--color-bg-elevated)' }} />
                     <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }} />
                     <Bar dataKey="Income" fill="var(--color-success)" radius={[4, 4, 0, 0]} maxBarSize={40} />
                     <Bar dataKey="Expenses" fill="var(--color-danger)" radius={[4, 4, 0, 0]} maxBarSize={40} />
                   </BarChart>
                 </ResponsiveContainer>
              </div>
           </div>

           {/* Category Spending Pie Chart */}
           <div className="glass-card p-5 flex flex-col">
              <h3 className="font-display font-semibold text-lg mb-6 flex items-center gap-2">
                 <PieChartIcon size={18} className="text-[var(--color-info)]" /> Spending by Category (This Month)
              </h3>
              <div className="flex-1 min-h-[300px] w-full min-w-0 overflow-hidden flex items-center justify-center">
                 {pieData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                        <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                 ) : (
                    <div className="text-center text-[var(--color-text-secondary)]">
                       <p>No expenses recorded this month.</p>
                    </div>
                 )}
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default ReportsPage;
