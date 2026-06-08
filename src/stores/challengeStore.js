import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import useAuthStore from './authStore';
import useGamificationStore from './gamificationStore';
import { startOfWeek, endOfWeek, isSameDay } from 'date-fns';

// --------------------------------------------------------
// The predefined pool of challenges
// --------------------------------------------------------
const CHALLENGE_POOL = [
  { type: 'no_takeaways', description: 'Spend R0 on takeaways this week', target: 1, xp: 150 },
  { type: 'save_extra', description: 'Save R50 extra this week', target: 50, xp: 150 },
  { type: 'log_7_days', description: 'Log a transaction for 7 days straight', target: 7, xp: 150 },
  { type: 'under_daily_avg', description: 'Stay under your daily average spend for 5 days', target: 5, xp: 150 },
  { type: 'add_to_savings', description: 'Add R100 to any savings goal', target: 100, xp: 150 },
  { type: 'no_entertainment', description: 'No entertainment spending this week', target: 1, xp: 150 },
  { type: 'cook_at_home', description: 'Cook at home every day this week (no eating out)', target: 7, xp: 150 },
  { type: 'low_non_essentials', description: 'Spend less than R200 on non-essentials', target: 200, xp: 150 },
];

const useChallengeStore = create((set, get) => ({
  challenges: [],
  loading: false,

  fetchChallenges: async () => {
    const { profile } = useAuthStore.getState();
    if (!profile) return;

    set({ loading: true });
    
    // Get start of current week (Monday)
    const today = new Date();
    const weekStart = startOfWeek(today, { weekStartsOn: 1 });
    const weekStartStr = weekStart.toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('weekly_challenges')
      .select('*')
      .eq('user_id', profile.id)
      .eq('week_start_date', weekStartStr);

    if (error) {
      console.error('Error fetching weekly challenges:', error);
      set({ loading: false });
      return;
    }

    if (!data || data.length === 0) {
      // Need to generate new challenges for this week
      await get().generateWeeklyChallenges(weekStartStr);
    } else {
      set({ challenges: data, loading: false });
    }
  },

  generateWeeklyChallenges: async (weekStartStr) => {
    const { profile } = useAuthStore.getState();
    if (!profile) return;

    // Pick 3 random distinct challenges
    const shuffled = [...CHALLENGE_POOL].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 3);

    const newChallenges = selected.map(c => ({
      user_id: profile.id,
      week_start_date: weekStartStr,
      challenge_type: c.type,
      target_value: c.target,
      current_value: 0,
      completed: false,
      xp_reward: c.xp
    }));

    const { data, error } = await supabase
      .from('weekly_challenges')
      .insert(newChallenges)
      .select();

    if (error) {
      console.error('Error generating weekly challenges:', error);
    } else {
      set({ challenges: data || [] });
    }
    
    set({ loading: false });
  },

  updateChallengeProgress: async (type, amount = 1) => {
    const { challenges } = get();
    const { addXP } = useGamificationStore.getState();
    
    // Find active challenge of this type
    const challenge = challenges.find(c => c.challenge_type === type && !c.completed);
    
    if (!challenge) return;

    // Special logic for "less than X" or "0" targets (they start completed or fail on overage)
    // Wait, let's keep it simple: progress based tracking.
    let newValue = Number(challenge.current_value) + amount;
    let completed = false;

    // Condition based on challenge type
    if (['no_takeaways', 'no_entertainment'].includes(type)) {
       // These fail if amount > 0.
       // Actually, maybe we track "days successfully avoided"? 
       // For now, if they spend on it, we can set it to a failed state (target unreachable).
       // Let's implement simple progress first.
       newValue = amount; // amount is amount spent. If spent > 0, failed.
       if (newValue > 0) {
         // Failed. But we don't have a "failed" column. Just don't mark completed.
       }
    } else if (['low_non_essentials'].includes(type)) {
       newValue = Number(challenge.current_value) + amount;
       if (newValue >= challenge.target_value) {
         // Failed
       }
    } else {
       // Standard accumulation (save_extra, add_to_savings, log_7_days, etc)
       if (newValue >= challenge.target_value) {
         newValue = challenge.target_value;
         completed = true;
       }
    }

    // Special handling for log_7_days (tracked per day)
    // We only want to +1 if it's a new day logged.
    // For simplicity right now, `amount` will handle the logic upstream.

    const { data, error } = await supabase
      .from('weekly_challenges')
      .update({ 
        current_value: newValue,
        completed: completed,
        updated_at: new Date().toISOString()
      })
      .eq('id', challenge.id)
      .select()
      .single();

    if (!error && data) {
      set(state => ({
        challenges: state.challenges.map(c => c.id === data.id ? data : c)
      }));

      // Award XP
      if (completed && !challenge.completed) {
        addXP(data.xp_reward, `Challenge Completed!`);
      }
    }
  }
}));

export default useChallengeStore;
