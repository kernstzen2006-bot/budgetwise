// ============================================================
// BudgetWise SA — Wishlist Store (Zustand)
// ============================================================
import { create } from 'zustand';
import { supabase } from '../lib/supabase';

const useWishlistStore = create((set, get) => ({
  // State
  items: [],
  loading: false,
  error: null,

  // ============================================================
  // FETCH WISHLIST
  // ============================================================
  fetchWishlist: async () => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('wishlist_items')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      set({ items: data || [], loading: false });
    } catch (error) {
      console.error('Error fetching wishlist:', error);
      set({ error: error.message, loading: false });
    }
  },

  // ============================================================
  // ADD ITEM
  // ============================================================
  addItem: async (item) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('wishlist_items')
        .insert({
          user_id: user.id,
          name: item.name,
          price: item.price,
          image_url: item.image_url || null,
          purchased: false,
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      set((state) => ({ items: [data, ...state.items] }));
      return { data, error: null };
    } catch (error) {
      console.error('Error adding wishlist item:', error);
      return { data: null, error: error.message };
    }
  },

  // ============================================================
  // UPDATE ITEM STATUS
  // ============================================================
  updateItemStatus: async (id, status) => {
    try {
      let updates = {};
      if (status === 'bought') updates = { purchased: true };
      else if (status === 'passed') updates = { purchased: false, expires_at: null };

      const { data, error } = await supabase
        .from('wishlist_items')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      set((state) => ({
        items: state.items.map((i) => (i.id === id ? data : i)),
      }));

      return { data, error: null };
    } catch (error) {
      console.error('Error updating wishlist status:', error);
      return { data: null, error: error.message };
    }
  },

  // ============================================================
  // DELETE ITEM
  // ============================================================
  deleteItem: async (id) => {
    try {
      const { error } = await supabase.from('wishlist_items').delete().eq('id', id);
      if (error) throw error;

      set((state) => ({
        items: state.items.filter((i) => i.id !== id),
      }));

      return { error: null };
    } catch (error) {
      return { error: error.message };
    }
  },

  // ============================================================
  // COMPUTED
  // ============================================================
  getProcessedItems: () => {
    const { items } = get();
    const now = new Date();

    return items.map((item) => {
      let isReadyToBuy = false;
      let hoursRemaining = 0;
      let computedStatus = 'passed';

      if (item.purchased) {
        computedStatus = 'bought';
      } else if (item.expires_at) {
        computedStatus = 'cooling_off';
        const expiresAt = new Date(item.expires_at);
        const diffMs = expiresAt - now;

        if (diffMs <= 0) {
          isReadyToBuy = true;
        } else {
          hoursRemaining = Math.ceil(diffMs / (1000 * 60 * 60));
        }
      }

      return {
        ...item,
        status: computedStatus,
        isReadyToBuy,
        hoursRemaining,
      };
    });
  },
}));

export default useWishlistStore;
