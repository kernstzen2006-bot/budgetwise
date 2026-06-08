// ============================================================
// BudgetWise SA — Savings Store (Zustand)
// ============================================================
import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import useGamificationStore from './gamificationStore';
import useChallengeStore from './challengeStore';

const useSavingsStore = create((set, get) => ({
  // State
  goals: [],
  contributions: [],
  roundUpJar: { total: 0, transactions: [] },
  loading: false,
  error: null,

  // ============================================================
  // FETCH SAVINGS DATA
  // ============================================================
  fetchSavingsData: async () => {
    set({ loading: true, error: null });
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Fetch Goals
      const { data: goalsData, error: goalsError } = await supabase
        .from('savings_goals')
        .select('*')
        .order('target_date', { ascending: true });

      if (goalsError) throw goalsError;

      // Fetch Contributions
      const { data: contribData, error: contribError } = await supabase
        .from('savings_contributions')
        .select('*')
        .order('date', { ascending: false });

      if (contribError) throw contribError;

      // Fetch Round-Up Jar
      const { data: roundUpData, error: roundUpError } = await supabase
        .from('round_up_jar')
        .select('*')
        .order('date', { ascending: false });

      if (roundUpError) throw roundUpError;

      const roundUpTotal = roundUpData ? roundUpData.reduce((sum, item) => sum + parseFloat(item.amount), 0) : 0;

      set({
        goals: goalsData || [],
        contributions: contribData || [],
        roundUpJar: { total: roundUpTotal, transactions: roundUpData || [] },
        loading: false,
      });
    } catch (error) {
      console.error('Error fetching savings data:', error);
      set({ error: error.message, loading: false });
    }
  },

  // ============================================================
  // GOAL MANAGEMENT
  // ============================================================
  addGoal: async (goal) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('savings_goals')
        .insert({
          user_id: user.id,
          name: goal.name,
          target_amount: goal.target_amount,
          target_date: goal.target_date,
          emoji: goal.emoji || '💰',
          cover_image_url: goal.cover_image_url || null,
          is_locked: goal.is_locked || false,
          lock_until: goal.lock_until || null,
        })
        .select()
        .single();

      if (error) throw error;

      set((state) => ({ goals: [...state.goals, data] }));
      return { data, error: null };
    } catch (error) {
      console.error('Error adding goal:', error);
      return { data: null, error: error.message };
    }
  },

  updateGoal: async (id, updates) => {
    try {
      const { data, error } = await supabase
        .from('savings_goals')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      set((state) => ({
        goals: state.goals.map((g) => (g.id === id ? data : g)),
      }));

      return { data, error: null };
    } catch (error) {
      console.error('Error updating goal:', error);
      return { data: null, error: error.message };
    }
  },

  deleteGoal: async (id) => {
    try {
      const { error } = await supabase.from('savings_goals').delete().eq('id', id);
      if (error) throw error;

      set((state) => ({
        goals: state.goals.filter((g) => g.id !== id),
      }));

      return { error: null };
    } catch (error) {
      console.error('Error deleting goal:', error);
      return { error: error.message };
    }
  },

  // ============================================================
  // CONTRIBUTIONS
  // ============================================================
  addContribution: async (goalId, amount, note = '') => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Check if locked
      const goal = get().goals.find((g) => g.id === goalId);
      if (amount < 0 && goal?.is_locked && new Date(goal.lock_until) > new Date()) {
        throw new Error('This goal is locked until ' + new Date(goal.lock_until).toLocaleDateString());
      }

      const { data: contrib, error: contribError } = await supabase
        .from('savings_contributions')
        .insert({
          user_id: user.id,
          goal_id: goalId,
          amount,
          note,
          date: new Date().toISOString().split('T')[0],
        })
        .select()
        .single();

      if (contribError) throw contribError;

      // Gamification: Milestone Tracking
      const oldAmount = parseFloat(goal.current_amount || 0);
      const targetAmount = parseFloat(goal.target_amount);
      const newAmount = oldAmount + parseFloat(amount);
      
      let xpMilestones = goal.xp_milestones || { "25": false, "50": false, "75": false, "100": false };
      if (typeof xpMilestones === 'string') {
        try { xpMilestones = JSON.parse(xpMilestones); } catch (e) { xpMilestones = { "25": false, "50": false, "75": false, "100": false }; }
      }

      const percent = targetAmount > 0 ? (newAmount / targetAmount) * 100 : 0;
      let milestonesUpdated = false;

      if (percent >= 25 && !xpMilestones["25"]) {
        xpMilestones["25"] = true;
        milestonesUpdated = true;
        useGamificationStore.getState().addXP(100, `Hit 25% of ${goal.name}!`);
      }
      if (percent >= 50 && !xpMilestones["50"]) {
        xpMilestones["50"] = true;
        milestonesUpdated = true;
        useGamificationStore.getState().addXP(200, `Hit 50% of ${goal.name}!`);
      }
      if (percent >= 75 && !xpMilestones["75"]) {
        xpMilestones["75"] = true;
        milestonesUpdated = true;
        useGamificationStore.getState().addXP(300, `Hit 75% of ${goal.name}!`);
      }
      if (percent >= 100 && !xpMilestones["100"]) {
        xpMilestones["100"] = true;
        milestonesUpdated = true;
        useGamificationStore.getState().addXP(500, `Hit 100% of ${goal.name}!`);
      }

      // Weekly Challenges
      const updateChallengeProgress = useChallengeStore.getState().updateChallengeProgress;
      updateChallengeProgress('save_extra', amount);
      updateChallengeProgress('add_to_savings', amount);

      const updateData = { current_amount: newAmount };
      if (milestonesUpdated) {
        updateData.xp_milestones = xpMilestones;
      }

      const { data: updatedGoal, error: updateError } = await supabase
        .from('savings_goals')
        .update(updateData)
        .eq('id', goalId)
        .select()
        .single();

      if (updateError) throw updateError;

      set((state) => ({
        contributions: [contrib, ...state.contributions],
        goals: state.goals.map((g) => (g.id === goalId ? updatedGoal : g)),
      }));

      return { data: contrib, error: null };
    } catch (error) {
      console.error('Error adding contribution:', error);
      return { data: null, error: error.message };
    }
  },

  // ============================================================
  // ROUND UP JAR -> GOAL TRANSFER
  // ============================================================
  transferRoundUpToGoal: async (goalId, amount) => {
     // For simplicity in Phase 3, we just deduct from the logical total and add a contribution.
     // In a full prod system, you might mark specific round_up_jar records as "transferred"
     const { roundUpJar } = get();
     if (amount > roundUpJar.total) return { error: "Insufficient round-up funds" };
     
     // 1. Add contribution to goal
     const result = await get().addContribution(goalId, amount, "Transferred from Round-Up Jar");
     if (result.error) return result;

     // 2. Consume round up entries to balance it
     let remainingToDeduct = amount;
     
     // Sort transactions oldest first
     const transactions = [...roundUpJar.transactions].sort((a,b) => new Date(a.date) - new Date(b.date));
     
     for (const t of transactions) {
        if (remainingToDeduct <= 0) break;
        const tAmount = parseFloat(t.amount);
        
        if (tAmount <= remainingToDeduct) {
           // Delete the whole transaction
           await supabase.from('round_up_jar').delete().eq('id', t.id);
           remainingToDeduct -= tAmount;
        } else {
           // Update transaction with reduced amount
           const newAmount = tAmount - remainingToDeduct;
           await supabase.from('round_up_jar').update({ amount: newAmount }).eq('id', t.id);
           remainingToDeduct = 0;
        }
     }

     // Refresh round-up data
     await get().fetchSavingsData();
     return { error: null };
  },

  // ============================================================
  // COMPUTED
  // ============================================================
  getGoalProgress: (goalId) => {
    const goal = get().goals.find((g) => g.id === goalId);
    if (!goal) return { percent: 0, remaining: 0 };
    
    const target = parseFloat(goal.target_amount);
    const current = parseFloat(goal.current_amount);
    
    const percent = target > 0 ? Math.min((current / target) * 100, 100) : 0;
    const remaining = Math.max(target - current, 0);
    
    return { percent, remaining };
  },

  getTotalSavings: () => {
     const { goals, roundUpJar } = get();
     const goalsTotal = goals.reduce((sum, g) => sum + parseFloat(g.current_amount), 0);
     return goalsTotal + roundUpJar.total;
  }
}));

export default useSavingsStore;
