import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Clock, ExternalLink, CheckCircle, XCircle, ShoppingBag, Trash2, Lock } from 'lucide-react';
import useWishlistStore from '../stores/wishlistStore';
import { formatCurrency } from '../lib/formatters';
import toast from 'react-hot-toast';

const WishlistModal = ({ isOpen, onClose }) => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [url, setUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { addItem } = useWishlistStore();

  useEffect(() => {
    if (isOpen) {
      setName('');
      setPrice('');
      setUrl('');
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !price || parseFloat(price) <= 0) {
      toast.error('Please enter a valid name and price');
      return;
    }

    setIsSubmitting(true);
    const { error } = await addItem({
      name,
      price: parseFloat(price),
      image_url: url || null,
    });
    setIsSubmitting(false);

    if (error) {
      toast.error(error);
    } else {
      toast.success('Added to cooling-off period! ⏳');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
        
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="glass-card w-full max-w-sm relative z-10 p-5"
        >
           <h3 className="text-lg font-display font-bold mb-2 flex items-center gap-2">
             <ShoppingBag size={20} className="text-[var(--color-accent)]" /> Add to Wishlist
           </h3>
           <p className="text-xs text-[var(--color-text-secondary)] mb-5">
              Force a 24-hour cooling-off period before you buy to prevent impulse purchases.
           </p>

           <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex-col gap-1 flex-1">
                 <label className="input-label mb-1 block">Item Name</label>
                 <input
                   type="text"
                   value={name}
                   onChange={(e) => setName(e.target.value)}
                   className="input"
                   placeholder="e.g. New Sneakers"
                   required
                 />
              </div>

              <div className="flex flex-col gap-1">
                <label className="input-label mb-1 block">Price</label>
                <div className="flex items-center gap-2 border border-[var(--color-border)] bg-[var(--color-bg-input)] rounded-md px-3 py-2 focus-within:border-[var(--color-accent)]">
                  <span className="text-[var(--color-text-secondary)] font-bold">R</span>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="bg-transparent w-full focus:outline-none"
                    placeholder="0.00"
                    step="10"
                    min="1"
                    required
                  />
                </div>
              </div>

              <div className="flex-col gap-1 flex-1">
                 <label className="input-label mb-1 block">Link (Optional)</label>
                 <input
                   type="url"
                   value={url}
                   onChange={(e) => setUrl(e.target.value)}
                   className="input"
                   placeholder="https://..."
                 />
              </div>

              <div className="flex gap-3 mt-2">
                 <button type="button" className="btn btn-ghost flex-1" onClick={onClose}>Cancel</button>
                 <button type="submit" className="btn btn-primary flex-1" disabled={isSubmitting || !name || !price}>
                   {isSubmitting ? 'Adding...' : 'Start 24h Timer'}
                 </button>
              </div>
           </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const WishlistPage = () => {
  const { fetchWishlist, getProcessedItems, updateItemStatus, deleteItem, loading } = useWishlistStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const items = getProcessedItems();
  
  const coolingItems = items.filter(i => i.status === 'cooling_off');
  const boughtItems = items.filter(i => i.status === 'bought');
  const passedItems = items.filter(i => i.status === 'passed');

  const handleUpdateStatus = async (id, status) => {
     await updateItemStatus(id, status);
     if (status === 'passed') toast.success("Great job resisting the impulse! 💪");
     if (status === 'bought') toast.success("Treat yourself! 🎉");
  };

  const handleDelete = async (id) => {
     if (window.confirm('Are you sure you want to delete this item?')) {
        await deleteItem(id);
     }
  };

  return (
    <div className="page-container flex flex-col min-h-screen pb-24 sm:pb-8">
      <div className="page-header flex justify-between items-end flex-shrink-0 mb-6">
        <div>
          <h1 className="page-title">24-Hour Wishlist</h1>
          <p className="page-subtitle">Beat impulse buying with forced cooling-off periods.</p>
        </div>
        <button className="btn btn-primary btn-sm hide-mobile" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} /> Add Item
        </button>
      </div>

      {loading ? (
         <div className="grid gap-4">
            <div className="skeleton h-32 w-full"></div>
            <div className="skeleton h-32 w-full"></div>
         </div>
      ) : (
         <div className="flex flex-col gap-8">
            
            {/* Active (Cooling Off) Items */}
            <section>
               <h3 className="font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider text-sm mb-4 flex items-center gap-2">
                  <Clock size={16} className="text-[var(--color-warning)]" /> Cooling Off
               </h3>
               
               {coolingItems.length === 0 ? (
                  <div className="glass-card-static p-6 text-center border-dashed border-2 border-[var(--color-border)]">
                     <p className="text-sm text-[var(--color-text-secondary)]">No items currently in the 24-hour waiting period.</p>
                  </div>
               ) : (
                  <div className="grid gap-4">
                     {coolingItems.map((item) => (
                        <div key={item.id} className="glass-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                           <div className="flex-1">
                              <div className="flex justify-between items-start mb-1">
                                 <h4 className="font-display font-semibold text-lg">{item.name}</h4>
                                 <p className="font-display font-bold text-[var(--color-text-primary)]">{formatCurrency(item.price)}</p>
                              </div>
                              {item.image_url && (
                                 <a href={item.image_url} target="_blank" rel="noopener noreferrer" className="text-xs text-[var(--color-info)] hover:underline flex items-center gap-1 mb-3">
                                    View Item <ExternalLink size={10} />
                                 </a>
                              )}
                              
                              {item.isReadyToBuy ? (
                                 <div className="flex items-center gap-2 text-sm text-[var(--color-success)] font-medium bg-[var(--color-success-bg)] p-2 rounded-md inline-flex w-fit">
                                    <CheckCircle size={16} /> 24 hours passed! You can buy it now.
                                 </div>
                              ) : (
                                 <div className="flex items-center gap-2 text-sm text-[var(--color-warning)] font-medium bg-[var(--color-warning-bg)] p-2 rounded-md inline-flex w-fit">
                                    <Clock size={16} /> {item.hoursRemaining} hours remaining
                                 </div>
                              )}
                           </div>
                           
                           <div className="flex gap-2 sm:flex-col shrink-0 border-t sm:border-t-0 sm:border-l border-[var(--color-border)] pt-4 sm:pt-0 sm:pl-4 mt-2 sm:mt-0">
                              {item.isReadyToBuy ? (
                                 <button 
                                    className="btn btn-primary btn-sm flex-1"
                                    onClick={() => handleUpdateStatus(item.id, 'bought')}
                                 >
                                    <CheckCircle size={14} /> I Bought It
                                 </button>
                              ) : (
                                 <button 
                                    className="btn btn-secondary btn-sm flex-1 opacity-50 cursor-not-allowed"
                                    disabled
                                    title="Wait 24 hours!"
                                 >
                                    <Lock size={14} /> Locked
                                 </button>
                              )}
                              <button 
                                 className="btn btn-ghost btn-sm flex-1 text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]"
                                 onClick={() => handleUpdateStatus(item.id, 'passed')}
                              >
                                 <XCircle size={14} /> I Passed
                              </button>
                           </div>
                        </div>
                     ))}
                  </div>
               )}
            </section>

            {/* History grid (Bought vs Passed) */}
            {(boughtItems.length > 0 || passedItems.length > 0) && (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Passed (Money Saved) */}
                  <section>
                     <h3 className="font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider text-sm mb-4 flex items-center gap-2">
                        <CheckCircle size={16} className="text-[var(--color-success)]" /> Resisted Impulses
                     </h3>
                     <div className="grid gap-3">
                        {passedItems.map(item => (
                           <div key={item.id} className="bg-[var(--color-bg-elevated)] p-3 rounded-lg flex items-center justify-between border border-[var(--color-border)] opacity-80 hover:opacity-100 transition-opacity">
                              <div className="flex-1 overflow-hidden pr-2">
                                 <p className="font-medium text-sm truncate line-through text-[var(--color-text-secondary)]">{item.name}</p>
                                 <p className="text-xs text-[var(--color-success)]">Saved {formatCurrency(item.price)}</p>
                              </div>
                              <button onClick={() => handleDelete(item.id)} className="text-[var(--color-text-tertiary)] hover:text-[var(--color-danger)] p-1"><Trash2 size={14} /></button>
                           </div>
                        ))}
                     </div>
                  </section>

                  {/* Bought */}
                  <section>
                     <h3 className="font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider text-sm mb-4 flex items-center gap-2">
                        <ShoppingBag size={16} className="text-[var(--color-info)]" /> Purchased
                     </h3>
                     <div className="grid gap-3">
                        {boughtItems.map(item => (
                           <div key={item.id} className="bg-[var(--color-bg-elevated)] p-3 rounded-lg flex items-center justify-between border border-[var(--color-border)] opacity-80 hover:opacity-100 transition-opacity">
                              <div className="flex-1 overflow-hidden pr-2">
                                 <p className="font-medium text-sm truncate">{item.name}</p>
                                 <p className="text-xs text-[var(--color-text-secondary)]">{formatCurrency(item.price)}</p>
                              </div>
                              <button onClick={() => handleDelete(item.id)} className="text-[var(--color-text-tertiary)] hover:text-[var(--color-danger)] p-1"><Trash2 size={14} /></button>
                           </div>
                        ))}
                     </div>
                  </section>
               </div>
            )}
         </div>
      )}

      {/* Floating Action Button (Mobile) */}
      <button
        className="fixed bottom-[calc(var(--bottom-nav-height)+16px)] right-4 w-14 h-14 bg-[var(--color-accent)] text-[var(--color-text-inverse)] rounded-full flex items-center justify-center shadow-lg shadow-[var(--color-accent-glow)] md:hidden z-30"
        onClick={() => setIsModalOpen(true)}
      >
        <Plus size={24} />
      </button>

      <WishlistModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
};

export default WishlistPage;
