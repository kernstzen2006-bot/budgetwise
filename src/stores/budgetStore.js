// ============================================================
// BudgetWise SA — Budget Store (Zustand)
// ============================================================
import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { getCurrentBudgetMonth } from '../lib/formatters';

const useBudgetStore = create((set, get) => ({
  // State
  budgets: [],
  loading: false,
  error: null,

  // ============================================================
  // FETCH BUDGETS
  // ============================================================
  fetchBudgets: async (month = null) => {
    set({ loading: true, error: null });
    try {
      const targetMonth = month || getCurrentBudgetMonth();

      const { data, error } = await supabase
        .from('budgets')
        .select('*')
        .eq('month', targetMonth)
        .order('category');

      if (error) throw error;
      set({ budgets: data || [], loading: false });
    } catch (error) {
      console.error('Error fetching budgets:', error);
      set({ error: error.message, loading: false });
    }
  },

  // ============================================================
  // SET BUDGET (upsert)
  // ============================================================
  setBudget: async (category, amount, month = null) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const targetMonth = month || getCurrentBudgetMonth();

      const { data, error } = await supabase
        .from('budgets')
        .upsert(
          {
            user_id: user.id,
            month: targetMonth,
            category,
            budget_amount: amount,
          },
          { onConflict: 'user_id,month,category' }
        )
        .select()
        .single();

      if (error) throw error;

      set((state) => {
        const existing = state.budgets.findIndex(
          (b) => b.category === category && b.month === targetMonth
        );
        if (existing >= 0) {
          const updated = [...state.budgets];
          updated[existing] = data;
          return { budgets: updated };
        }
        return { budgets: [...state.budgets, data] };
      });

      return { data, error: null };
    } catch (error) {
      console.error('Error setting budget:', error);
      return { data: null, error: error.message };
    }
  },

  // ============================================================
  // SET MULTIPLE BUDGETS AT ONCE
  // ============================================================
  setBulkBudgets: async (budgetEntries, month = null) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const targetMonth = month || getCurrentBudgetMonth();

      const records = budgetEntries.map((entry) => ({
        user_id: user.id,
        month: targetMonth,
        category: entry.category,
        budget_amount: entry.amount,
      }));

      const { data, error } = await supabase
        .from('budgets')
        .upsert(records, { onConflict: 'user_id,month,category' })
        .select();

      if (error) throw error;

      set({ budgets: data || [] });
      return { data, error: null };
    } catch (error) {
      console.error('Error setting budgets:', error);
      return { data: null, error: error.message };
    }
  },

  // ============================================================
  // DELETE BUDGET
  // ============================================================
  deleteBudget: async (id) => {
    try {
      const { error } = await supabase.from('budgets').delete().eq('id', id);
      if (error) throw error;

      set((state) => ({
        budgets: state.budgets.filter((b) => b.id !== id),
      }));
      return { error: null };
    } catch (error) {
      return { error: error.message };
    }
  },

  // ============================================================
  // COMPUTED: Budget vs Actual
  // ============================================================
  getBudgetVsActual: (transactions) => {
    const { budgets } = get();
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // Get expenses this month by category
    const expenses = (transactions || []).filter(
      (t) => t.type === 'expense' && new Date(t.date) >= monthStart
    );

    const spentByCategory = {};
    expenses.forEach((t) => {
      spentByCategory[t.category] = (spentByCategory[t.category] || 0) + parseFloat(t.amount);
    });

    // Merge budgets with actual spending
    return budgets.map((budget) => {
      const spent = spentByCategory[budget.category] || 0;
      const budgetAmount = parseFloat(budget.budget_amount);
      const remaining = budgetAmount - spent;
      const percentUsed = budgetAmount > 0 ? (spent / budgetAmount) * 100 : 0;

      let status = 'under'; // green
      if (percentUsed >= 100) status = 'over'; // red
      else if (percentUsed >= 80) status = 'warning'; // amber

      return {
        ...budget,
        budgetAmount,
        spent,
        remaining,
        percentUsed: Math.min(percentUsed, 100),
        status,
      };
    });
  },

  // Total budgeted vs total income
  getBudgetSummary: (transactions, monthlyIncome = 0) => {
    const { budgets } = get();

    const totalBudgeted = budgets.reduce(
      (sum, b) => sum + parseFloat(b.budget_amount),
      0
    );

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const monthIncome = (transactions || [])
      .filter((t) => t.type === 'income' && new Date(t.date) >= monthStart)
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const effectiveIncome = monthIncome || monthlyIncome;
    const unassigned = effectiveIncome - totalBudgeted;

    return {
      totalBudgeted,
      monthlyIncome: effectiveIncome,
      unassigned,
      categoryCount: budgets.length,
    };
  },

  // ============================================================
  // REALTIME SUBSCRIPTION
  // ============================================================
  subscribeToChanges: () => {
    const channel = supabase
      .channel('budgets-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'budgets' },
        () => {
          // Refetch on any change for simplicity
          get().fetchBudgets();
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  },
}));

export default useBudgetStore;
