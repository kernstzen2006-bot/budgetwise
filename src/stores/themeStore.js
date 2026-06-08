// ============================================================
// BudgetWise SA — Theme Store (Zustand)
// ============================================================
import { create } from 'zustand';

const useThemeStore = create((set) => ({
  theme: localStorage.getItem('budgetwise-theme') || 'dark',

  setTheme: (theme) => {
    localStorage.setItem('budgetwise-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    set({ theme });
  },

  toggleTheme: () => {
    set((state) => {
      const newTheme = state.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('budgetwise-theme', newTheme);
      document.documentElement.setAttribute('data-theme', newTheme);
      return { theme: newTheme };
    });
  },

  initializeTheme: () => {
    const saved = localStorage.getItem('budgetwise-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    set({ theme: saved });
  },
}));

export default useThemeStore;
