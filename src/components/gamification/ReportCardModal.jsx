import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Award, ChevronLeft, ChevronRight } from 'lucide-react';
import useReportCardStore from '../../stores/reportCardStore';
import { formatCurrency } from '../../lib/formatters';

const ReportCardModal = ({ isOpen, onClose }) => {
  const { currentReport, generateReportCard, loading } = useReportCardStore();
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    if (isOpen) {
      const loadReport = async () => {
        const month = currentDate.getMonth() + 1; // 1-12
        const year = currentDate.getFullYear();
        await generateReportCard(month, year, false); // Generate but don't force save just for viewing
      };
      loadReport();
    }
  }, [isOpen, currentDate, generateReportCard]);

  const handlePrevMonth = () => {
    const prev = new Date(currentDate);
    prev.setMonth(prev.getMonth() - 1);
    setCurrentDate(prev);
  };

  const handleNextMonth = () => {
    const next = new Date(currentDate);
    next.setMonth(next.getMonth() + 1);
    setCurrentDate(next);
  };

  const getMonthName = (date) => {
    return date.toLocaleString('default', { month: 'long', year: 'numeric' });
  };

  if (!isOpen) return null;

  const categories = currentReport?.category_grades ? Object.values(currentReport.category_grades) : [];

  return (
    <AnimatePresence>
      <motion.div 
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div 
          className="relative w-full max-w-2xl overflow-hidden rounded-xl bg-[#FDFBF7] text-[#1E2330] shadow-2xl"
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 20 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-[#1E2330]/10 p-4">
            <div className="flex items-center gap-4">
              <button onClick={handlePrevMonth} className="p-2 hover:bg-black/5 rounded-full transition-colors">
                <ChevronLeft size={20} />
              </button>
              <h2 className="text-lg sm:text-xl font-bold font-syne uppercase tracking-wider text-center min-w-[150px] sm:min-w-[200px]">
                {getMonthName(currentDate)}
              </h2>
              <button 
                onClick={handleNextMonth} 
                className="p-2 hover:bg-black/5 rounded-full transition-colors"
                disabled={currentDate.getMonth() === new Date().getMonth() && currentDate.getFullYear() === new Date().getFullYear()}
              >
                <ChevronRight size={20} className={currentDate.getMonth() === new Date().getMonth() && currentDate.getFullYear() === new Date().getFullYear() ? 'opacity-30' : ''} />
              </button>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-black/5 rounded-full transition-colors text-[#1E2330]">
              <X size={24} />
            </button>
          </div>

          <div className="p-6 sm:p-8">
            <div className="text-center mb-6 sm:mb-8">
              <h1 className="text-xl sm:text-3xl font-bold font-syne mb-2 tracking-widest text-[#1E2330] uppercase border-b-2 sm:border-b-4 border-[#1E2330] inline-block pb-1">
                BudgetWise Report Card
              </h1>
              <p className="text-sm font-mono mt-2 opacity-70">CONFIDENTIAL STUDENT RECORD</p>
            </div>

            {loading ? (
              <div className="py-20 flex justify-center">
                <div className="w-8 h-8 border-4 border-[#1E2330] border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : !currentReport || categories.length === 0 ? (
              <div className="text-center py-20 opacity-60">
                <p className="font-mono">No budget or spending data found for this month.</p>
              </div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row justify-between items-center bg-[#1E2330]/5 p-6 rounded-lg mb-8 border border-[#1E2330]/10">
                  <div className="text-center sm:text-left mb-4 sm:mb-0">
                    <p className="text-sm uppercase font-bold tracking-wider opacity-60 mb-1">Overall Grade</p>
                    <div className="flex items-center justify-center sm:justify-start gap-3">
                      <span className="text-4xl sm:text-5xl font-bold font-mono text-[#1E2330]">{currentReport.overall_grade}</span>
                      <span className="text-xs sm:text-sm font-mono bg-[#1E2330] text-white px-2 py-1 rounded">GPA: {currentReport.gpa}</span>
                    </div>
                  </div>
                  <div className="w-16 h-16 rounded-full bg-[#1E2330] text-white flex items-center justify-center">
                    <Award size={32} />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-sm border-collapse">
                    <thead>
                      <tr className="border-b-2 border-[#1E2330] text-[#1E2330] uppercase tracking-wider">
                        <th className="py-3 px-2">Subject (Category)</th>
                        <th className="py-3 px-2 text-center">Grade</th>
                        <th className="py-3 px-2 hidden sm:table-cell">Budget</th>
                        <th className="py-3 px-2 hidden sm:table-cell">Spent</th>
                        <th className="py-3 px-2">Remarks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map((cat, idx) => (
                        <tr key={idx} className="border-b border-[#1E2330]/10 hover:bg-[#1E2330]/5 transition-colors">
                          <td className="py-4 px-2 font-bold whitespace-nowrap">{cat.name}</td>
                          <td className="py-4 px-2 text-center">
                            <span className={`inline-block w-8 text-center font-bold text-lg ${
                              cat.grade === 'A' ? 'text-green-700' :
                              cat.grade === 'B' ? 'text-blue-700' :
                              cat.grade === 'C' ? 'text-yellow-700' :
                              cat.grade === 'D' ? 'text-orange-700' : 'text-red-700'
                            }`}>
                              {cat.grade}
                            </span>
                          </td>
                          <td className="py-4 px-2 hidden sm:table-cell">{formatCurrency(cat.budget)}</td>
                          <td className="py-4 px-2 hidden sm:table-cell">{formatCurrency(cat.spent)}</td>
                          <td className="py-4 px-2 italic text-xs leading-tight opacity-80">{cat.feedback}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-8 border-t-2 border-[#1E2330]/10 pt-4 flex justify-between items-center font-mono text-xs opacity-50">
                  <p>Generated by BudgetWise SA</p>
                  <p>Signature: ______________</p>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ReportCardModal;
