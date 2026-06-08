import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import useGamificationStore from '../../stores/gamificationStore';

const XPToast = () => {
  const { xpToasts } = useGamificationStore();

  return (
    <div className="fixed bottom-24 left-0 right-0 pointer-events-none z-50 flex flex-col items-center gap-2">
      <AnimatePresence>
        {xpToasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 50, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 1.2 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="bg-brand-primary text-white px-4 py-2 rounded-full font-bold shadow-[0_0_15px_rgba(37,99,235,0.5)] border border-blue-400/30 flex items-center gap-2 backdrop-blur-md"
          >
            <span className="text-xl">✨</span>
            <div className="flex flex-col">
              <span className="text-sm leading-tight text-blue-100">{toast.reason}</span>
              <span className="text-lg leading-tight">+{toast.amount} XP</span>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default XPToast;
