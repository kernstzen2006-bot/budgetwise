import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import useAuthStore from './authStore';
import useGamificationStore from './gamificationStore';
import confetti from 'canvas-confetti';
import { differenceInDays, parseISO, startOfDay, endOfDay } from 'date-fns';

const useNoSpendStore = create((set, get) => ({
  noSpendDays: [],
  currentStreak: 0,
  personalBest: 0,
  loading: false,

  fetchNoSpendDays: async () => {
    const { profile } = useAuthStore.getState();
    if (!profile) return;

    set({ loading: true });

    const { data, error } = await supabase
      .from('no_spend_days')
      .select('*')
      .eq('user_id', profile.id)
      .order('date', { ascending: false });

    if (error) {
      console.error('Error fetching no-spend days:', error);
      set({ loading: false });
      return;
    }

    set({ noSpendDays: data || [], loading: false });
    get().calculateStreaks();
  },

  markNoSpendDay: async (dateStr) => {
    const { profile } = useAuthStore.getState();
    if (!profile) return;

    // Check if already marked
    const existing = get().noSpendDays.find(d => d.date === dateStr);
    if (existing) return;

    const newRecord = {
      user_id: profile.id,
      date: dateStr,
      is_no_spend: true
    };

    const { data, error } = await supabase
      .from('no_spend_days')
      .insert(newRecord)
      .select()
      .single();

    if (error) {
      console.error('Error marking no-spend day:', error);
      return;
    }

    set(state => ({
      noSpendDays: [data, ...state.noSpendDays].sort((a, b) => new Date(b.date) - new Date(a.date))
    }));

    get().calculateStreaks();

    // Award XP and also update the Spending Streak
    useGamificationStore.getState().addXP(25, 'No-Spend Day Logged!');
    useGamificationStore.getState().forceIncrementSpendingStreak();
    
    // Check for celebrations
    get().checkCelebrations();
  },

  calculateStreaks: () => {
    const { noSpendDays } = get();
    if (noSpendDays.length === 0) {
      set({ currentStreak: 0, personalBest: 0 });
      return;
    }

    // Sort ascending for easier streak calculation
    const sorted = [...noSpendDays].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    let currentStreak = 1;
    let personalBest = 1;
    
    for (let i = 1; i < sorted.length; i++) {
      const prevDate = new Date(sorted[i - 1].date);
      const currDate = new Date(sorted[i].date);
      
      const diff = differenceInDays(startOfDay(currDate), startOfDay(prevDate));
      
      if (diff === 1) {
        currentStreak++;
      } else if (diff > 1) {
        currentStreak = 1;
      }

      if (currentStreak > personalBest) {
        personalBest = currentStreak;
      }
    }

    // But wait! If the current date is way past the last recorded date, currentStreak might be broken.
    // For a no-spend tracker, current streak is only valid if the last record was today or yesterday.
    const today = startOfDay(new Date());
    const lastRecordDate = startOfDay(new Date(sorted[sorted.length - 1].date));
    const diffToToday = differenceInDays(today, lastRecordDate);

    if (diffToToday > 1) {
      currentStreak = 0; // Streak broken
    }

    set({ currentStreak, personalBest });
  },

  checkCelebrations: () => {
    const { currentStreak } = get();
    const milestones = [3, 7, 14, 30];
    
    if (milestones.includes(currentStreak)) {
      // Fire confetti
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#00E676', '#10B981', '#34D399', '#A7F3D0']
      });

      // Bonus XP
      let bonus = 0;
      if (currentStreak === 3) bonus = 50;
      if (currentStreak === 7) bonus = 150;
      if (currentStreak === 14) bonus = 300;
      if (currentStreak === 30) bonus = 1000;

      if (bonus > 0) {
        useGamificationStore.getState().addXP(bonus, `${currentStreak}-Day No-Spend Streak! 🔥`);
      }
    }
  }
}));

export default useNoSpendStore;
