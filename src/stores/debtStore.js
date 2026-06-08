// ============================================================
// BudgetWise SA — Debt Store (Zustand)
// ============================================================
import { create } from 'zustand';
import { supabase } from '../lib/supabase';

const useDebtStore = create((set, get) => ({
  debts: [],
  loading: false,
  error: null,

  fetchDebts: async () => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('debts')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      set({ debts: data || [], loading: false });
    } catch (error) {
      console.error('Error fetching debts:', error);
      set({ error: error.message, loading: false });
    }
  },

  addDebt: async (debt) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('debts')
        .insert({
          user_id: user.id,
          name: debt.name,
          is_owed_to_me: debt.type === 'owed',
          total_amount: debt.amount_total,
          remaining_amount: debt.amount_total,
        })
        .select()
        .single();

      if (error) throw error;

      set((state) => ({ debts: [data, ...state.debts] }));
      return { data, error: null };
    } catch (error) {
      console.error('Error adding debt:', error);
      return { data: null, error: error.message };
    }
  },

  updateDebtPayment: async (id, amount_paid) => {
    try {
      const debt = get().debts.find(d => d.id === id);
      const remaining_amount = Math.max(0, parseFloat(debt.total_amount) - amount_paid);
      
      const { data, error } = await supabase
        .from('debts')
        .update({ remaining_amount, is_paid_off: remaining_amount <= 0 })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      set((state) => ({
        debts: state.debts.map((d) => (d.id === id ? data : d)),
      }));

      return { data, error: null };
    } catch (error) {
      console.error('Error updating debt payment:', error);
      return { data: null, error: error.message };
    }
  },

  deleteDebt: async (id) => {
    try {
      const { error } = await supabase.from('debts').delete().eq('id', id);
      if (error) throw error;

      set((state) => ({
        debts: state.debts.filter((d) => d.id !== id),
      }));

      return { error: null };
    } catch (error) {
      return { error: error.message };
    }
  },
  
  getSummary: () => {
     const { debts } = get();
     const owing = debts.filter(d => !d.is_owed_to_me).reduce((sum, d) => sum + parseFloat(d.remaining_amount), 0);
     const owed = debts.filter(d => d.is_owed_to_me).reduce((sum, d) => sum + parseFloat(d.remaining_amount), 0);
     return { owing, owed };
  }
}));

export default useDebtStore;
