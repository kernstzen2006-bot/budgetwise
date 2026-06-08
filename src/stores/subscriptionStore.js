// ============================================================
// BudgetWise SA — Subscription Store (Zustand)
// ============================================================
import { create } from 'zustand';
import { supabase } from '../lib/supabase';

const useSubscriptionStore = create((set, get) => ({
  subscriptions: [],
  loading: false,
  error: null,

  fetchSubscriptions: async () => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .order('next_due_date', { ascending: true });

      if (error) throw error;
      set({ subscriptions: data || [], loading: false });
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
      set({ error: error.message, loading: false });
    }
  },

  addSubscription: async (sub) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('subscriptions')
        .insert({
          user_id: user.id,
          name: sub.name,
          amount: sub.amount,
          billing_cycle: sub.billing_cycle || 'monthly',
          next_due_date: sub.next_due_date,
          is_active: true,
        })
        .select()
        .single();

      if (error) throw error;

      set((state) => ({ subscriptions: [...state.subscriptions, data].sort((a,b) => new Date(a.next_due_date) - new Date(b.next_due_date)) }));
      return { data, error: null };
    } catch (error) {
      console.error('Error adding subscription:', error);
      return { data: null, error: error.message };
    }
  },

  updateSubscriptionStatus: async (id, is_active) => {
    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .update({ is_active })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      set((state) => ({
        subscriptions: state.subscriptions.map((s) => (s.id === id ? data : s)),
      }));

      return { data, error: null };
    } catch (error) {
      console.error('Error updating subscription status:', error);
      return { data: null, error: error.message };
    }
  },

  deleteSubscription: async (id) => {
    try {
      const { error } = await supabase.from('subscriptions').delete().eq('id', id);
      if (error) throw error;

      set((state) => ({
        subscriptions: state.subscriptions.filter((s) => s.id !== id),
      }));

      return { error: null };
    } catch (error) {
      return { error: error.message };
    }
  },
  
  getMonthlyCost: () => {
     const { subscriptions } = get();
     return subscriptions
       .filter(s => s.is_active)
       .reduce((sum, s) => {
          let monthlyAmount = parseFloat(s.amount);
          if (s.billing_cycle === 'yearly') monthlyAmount = monthlyAmount / 12;
          if (s.billing_cycle === 'weekly') monthlyAmount = monthlyAmount * 4.33;
          return sum + monthlyAmount;
       }, 0);
  }
}));

export default useSubscriptionStore;
