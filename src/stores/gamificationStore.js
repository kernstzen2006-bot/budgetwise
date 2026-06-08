import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import useAuthStore from './authStore';
import useChallengeStore from './challengeStore';

const LEVEL_THRESHOLDS = [
  { xp: 0, title: 'Broke Student' },
  { xp: 500, title: 'Budget Apprentice' },
  { xp: 1500, title: 'Rand Ranger' },
  { xp: 3500, title: 'Savings Soldier' },
  { xp: 7000, title: 'Money Mogul' },
  { xp: 15000, title: 'Financial Legend' },
];

const calculateLevel = (xp) => {
  let currentLevel = LEVEL_THRESHOLDS[0];
  let nextLevel = LEVEL_THRESHOLDS[1];
  
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i].xp) {
      currentLevel = LEVEL_THRESHOLDS[i];
      nextLevel = LEVEL_THRESHOLDS[i + 1] || null;
    } else {
      break;
    }
  }
  
  return { currentLevel, nextLevel };
};

const useGamificationStore = create((set, get) => ({
  xp: 0,
  levelTitle: 'Broke Student',
  loginStreak: 1,
  lastLoginDate: null,
  nextLevelXP: 500,
  xpProgress: 0,
  loading: false,
  spendingStreak: 0,
  bestSpendingStreak: 0,
  lastSpendingCheckDate: null,
  
  // Toast system for XP gains
  xpToasts: [],

  fetchGamificationData: async () => {
    const { user } = useAuthStore.getState();
    if (!user) return;

    set({ loading: true });
    
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('xp, level_title, login_streak, last_login_date, spending_streak, best_spending_streak, last_spending_check_date')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      
      const { currentLevel, nextLevel } = calculateLevel(data.xp || 0);
      const progress = nextLevel 
        ? ((data.xp || 0) - currentLevel.xp) / (nextLevel.xp - currentLevel.xp) * 100 
        : 100;

      set({
        xp: data.xp || 0,
        levelTitle: data.level_title || 'Broke Student',
        loginStreak: data.login_streak || 1,
        lastLoginDate: data.last_login_date,
        spendingStreak: data.spending_streak || 0,
        bestSpendingStreak: data.best_spending_streak || 0,
        lastSpendingCheckDate: data.last_spending_check_date,
        nextLevelXP: nextLevel ? nextLevel.xp : currentLevel.xp,
        xpProgress: progress,
        loading: false
      });
      
      get().checkDailyLogin();
      get().checkSpendingStreak();
    } catch (error) {
      console.error('Error fetching gamification data:', error);
      set({ loading: false });
    }
  },

  checkDailyLogin: async () => {
    const { user } = useAuthStore.getState();
    if (!user) return;

    const { lastLoginDate, loginStreak } = get();
    const today = new Date();
    
    // Convert to SAST (UTC+2) for consistent daily checks
    const options = { timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit' };
    const todayStr = new Intl.DateTimeFormat('en-ZA', options).format(today).split('/').reverse().join('-'); // YYYY-MM-DD roughly, let's just use string slicing carefully
    
    // More robust way to get YYYY-MM-DD in SAST:
    const sastDate = new Date(today.getTime() + (2 * 60 * 60 * 1000));
    const todayISO = sastDate.toISOString().split('T')[0];

    if (!lastLoginDate) {
      // First login ever tracked
      await updateLoginData(user.id, todayISO, 1);
      return;
    }

    if (lastLoginDate === todayISO) {
      // Already logged in today
      return;
    }

    // Check if yesterday was the last login date
    const yesterday = new Date(sastDate);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayISO = yesterday.toISOString().split('T')[0];

    let newStreak = 1;
    if (lastLoginDate === yesterdayISO) {
      newStreak = loginStreak + 1;
    }
    
    await updateLoginData(user.id, todayISO, newStreak);
    
    // Weekly Challenge: Log every transaction for 7 days straight 
    // (Approximated by logging in every day)
    useChallengeStore.getState().updateChallengeProgress('log_7_days', 1);
    
    // Streak logic
    if (newStreak % 7 === 0) {
      get().addXP(200, '7 Day Login Streak! 🔥');
    }
  },

  checkSpendingStreak: async () => {
    const { user, profile } = useAuthStore.getState();
    if (!user || !profile) return;

    const { spendingStreak, bestSpendingStreak, lastSpendingCheckDate } = get();
    
    // Calculate Daily Limit
    const income = Number(profile.monthly_income || 0);
    // Rough estimate of fixed expenses if we don't have exact (maybe 50% of income is fixed)
    // Or we could calculate from budgets, but for gamification simplicity:
    const fixedExpenses = income * 0.4; // assume 40% is fixed
    const dailyLimit = (income - fixedExpenses) / 30;

    // Check today's spend
    const { transactions } = await import('./transactionStore').then(m => m.default.getState());
    
    const today = new Date();
    const sastDate = new Date(today.getTime() + (2 * 60 * 60 * 1000));
    const todayISO = sastDate.toISOString().split('T')[0];

    const todaysExpenses = transactions
      .filter(t => t.type === 'expense' && t.date === todayISO)
      .reduce((sum, t) => sum + Number(t.amount), 0);

    let newStreak = spendingStreak;
    let newBest = bestSpendingStreak;

    // If we haven't checked today, and spend is UNDER limit, we wait until tomorrow to confirm?
    // Or we just update it live: if they are over, it breaks immediately.
    if (todaysExpenses > dailyLimit) {
      newStreak = 0; // Broken!
    } else {
      // If we haven't given them a point for yesterday yet...
      const yesterday = new Date(sastDate);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayISO = yesterday.toISOString().split('T')[0];

      if (lastSpendingCheckDate !== todayISO && lastSpendingCheckDate !== yesterdayISO) {
        // They missed a day, reset.
        newStreak = 0;
      } else if (lastSpendingCheckDate === yesterdayISO) {
        // Safe to increment for yesterday
        newStreak += 1;
        if (newStreak > newBest) newBest = newStreak;
        
        // Milestone celebrations inside addXP or just check here
        const milestones = [7, 14, 21, 30];
        if (milestones.includes(newStreak)) {
           get().addXP(300, `${newStreak}-Day Spending Streak! 🔥`);
           import('canvas-confetti').then(confetti => {
             confetti.default({ particleCount: 150, spread: 80, colors: ['#FF6B6B', '#FFD93D'] });
           });
        }
      }
    }

    if (newStreak !== spendingStreak || newBest !== bestSpendingStreak || lastSpendingCheckDate !== todayISO) {
      set({ spendingStreak: newStreak, bestSpendingStreak: newBest, lastSpendingCheckDate: todayISO });
      await supabase.from('profiles').update({
        spending_streak: newStreak,
        best_spending_streak: newBest,
        last_spending_check_date: todayISO
      }).eq('id', user.id);
    }
  },

  forceIncrementSpendingStreak: async () => {
    // When marking a day as "No Spend", it counts as staying under the daily limit
    const { user } = useAuthStore.getState();
    if (!user) return;

    const { spendingStreak, bestSpendingStreak, lastSpendingCheckDate } = get();
    
    const today = new Date();
    const sastDate = new Date(today.getTime() + (2 * 60 * 60 * 1000));
    const todayISO = sastDate.toISOString().split('T')[0];

    // If we haven't already incremented for today, increment it
    if (lastSpendingCheckDate !== todayISO) {
      const newStreak = spendingStreak + 1;
      const newBest = newStreak > bestSpendingStreak ? newStreak : bestSpendingStreak;

      set({ spendingStreak: newStreak, bestSpendingStreak: newBest, lastSpendingCheckDate: todayISO });
      
      await supabase.from('profiles').update({
        spending_streak: newStreak,
        best_spending_streak: newBest,
        last_spending_check_date: todayISO
      }).eq('id', user.id);

      // Milestone celebrations
      const milestones = [7, 14, 21, 30];
      if (milestones.includes(newStreak)) {
         get().addXP(300, `${newStreak}-Day Spending Streak! 🔥`);
         import('canvas-confetti').then(confetti => {
           confetti.default({ particleCount: 150, spread: 80, colors: ['#FF6B6B', '#FFD93D'] });
         });
      }
    }
  },

  addXP: async (amount, reason) => {
    const { user } = useAuthStore.getState();
    if (!user) return;

    const currentXP = get().xp;
    const newXP = currentXP + amount;
    const { currentLevel, nextLevel } = calculateLevel(newXP);
    
    const progress = nextLevel 
      ? (newXP - currentLevel.xp) / (nextLevel.xp - currentLevel.xp) * 100 
      : 100;

    // Show Toast
    const newToast = { id: Date.now(), amount, reason };
    set(state => ({ xpToasts: [...state.xpToasts, newToast] }));
    
    // Remove toast after 3 seconds
    setTimeout(() => {
      set(state => ({ xpToasts: state.xpToasts.filter(t => t.id !== newToast.id) }));
    }, 3000);

    // Update Local State
    set({
      xp: newXP,
      levelTitle: currentLevel.title,
      nextLevelXP: nextLevel ? nextLevel.xp : currentLevel.xp,
      xpProgress: progress
    });

    // Sync to Supabase
    try {
      await supabase
        .from('profiles')
        .update({ 
          xp: newXP, 
          level_title: currentLevel.title 
        })
        .eq('id', user.id);
    } catch (error) {
      console.error('Error adding XP:', error);
    }
  },
  
  removeToast: (id) => {
    set(state => ({ xpToasts: state.xpToasts.filter(t => t.id !== id) }));
  }
}));

async function updateLoginData(userId, todayISO, newStreak) {
  try {
    await supabase
      .from('profiles')
      .update({ 
        last_login_date: todayISO, 
        login_streak: newStreak 
      })
      .eq('id', userId);
    useGamificationStore.setState({ lastLoginDate: todayISO, loginStreak: newStreak });
  } catch (error) {
    console.error('Error updating login data:', error);
  }
}

export default useGamificationStore;
