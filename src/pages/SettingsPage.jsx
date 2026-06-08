import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Moon, Sun, LogOut, Bell, Shield, Wallet } from 'lucide-react';
import useAuthStore from '../stores/authStore';
import useThemeStore from '../stores/themeStore';
import toast from 'react-hot-toast';

const SettingsPage = () => {
  const { profile, logout, updateProfile } = useAuthStore();
  const { isDarkMode, toggleTheme } = useThemeStore();
  
  const [isUpdating, setIsUpdating] = useState(false);
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    monthly_income: profile?.monthly_income || 0,
    payday_date: profile?.payday_date || 25,
  });

  const handleLogout = async () => {
    const { error } = await logout();
    if (error) toast.error('Failed to log out');
    else toast.success('Logged out successfully');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    const { error } = await updateProfile(formData);
    setIsUpdating(false);
    
    if (error) {
      toast.error('Failed to update profile');
    } else {
      toast.success('Profile updated successfully');
    }
  };

  return (
    <div className="page-container flex flex-col min-h-screen pb-24 sm:pb-8">
      <div className="page-header mb-6">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your account and preferences.</p>
      </div>

      <div className="flex flex-col gap-8 max-w-2xl">
        
        {/* Profile Settings */}
        <section>
          <h3 className="font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider text-sm mb-4 flex items-center gap-2">
            <User size={16} /> Personal Information
          </h3>
          <div className="glass-card p-5">
             <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
                <div>
                   <label className="input-label mb-1 block">Full Name</label>
                   <input 
                      type="text" 
                      className="input" 
                      value={formData.full_name}
                      onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                   />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   <div>
                      <label className="input-label mb-1 block">Monthly Income (ZAR)</label>
                      <input 
                         type="number" 
                         className="input" 
                         value={formData.monthly_income}
                         onChange={(e) => setFormData({...formData, monthly_income: parseFloat(e.target.value)})}
                      />
                   </div>
                   <div>
                      <label className="input-label mb-1 block">Payday Date (1-31)</label>
                      <input 
                         type="number" 
                         className="input" 
                         min="1" max="31"
                         value={formData.payday_date}
                         onChange={(e) => setFormData({...formData, payday_date: parseInt(e.target.value)})}
                      />
                   </div>
                </div>

                <div className="flex justify-end mt-2">
                   <button type="submit" className="btn btn-primary btn-sm" disabled={isUpdating}>
                      {isUpdating ? 'Saving...' : 'Save Changes'}
                   </button>
                </div>
             </form>
          </div>
        </section>

        {/* Preferences */}
        <section>
          <h3 className="font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider text-sm mb-4 flex items-center gap-2">
            <Shield size={16} /> Preferences
          </h3>
          <div className="glass-card flex flex-col divide-y divide-[var(--color-border)]">
             
             {/* Theme Toggle */}
             <div className="p-4 flex items-center justify-between">
                <div>
                   <p className="font-semibold">App Theme</p>
                   <p className="text-xs text-[var(--color-text-secondary)]">Switch between dark and light mode</p>
                </div>
                <button 
                  onClick={toggleTheme}
                  className="w-12 h-12 rounded-full bg-[var(--color-bg-elevated)] flex items-center justify-center border border-[var(--color-border)] hover:bg-[var(--color-bg-card-hover)] transition-colors"
                >
                   {isDarkMode ? <Sun size={20} className="text-[var(--color-warning)]" /> : <Moon size={20} className="text-[var(--color-info)]" />}
                </button>
             </div>

             {/* Placeholder for Notifications */}
             <div className="p-4 flex items-center justify-between opacity-50 cursor-not-allowed" title="Coming soon">
                <div>
                   <p className="font-semibold flex items-center gap-2">Push Notifications <span className="badge badge-info scale-75 origin-left">Soon</span></p>
                   <p className="text-xs text-[var(--color-text-secondary)]">Get reminded about budgets and bills</p>
                </div>
                <Bell size={20} className="text-[var(--color-text-tertiary)]" />
             </div>

          </div>
        </section>

        {/* Danger Zone */}
        <section>
           <h3 className="font-semibold text-[var(--color-danger)] uppercase tracking-wider text-sm mb-4">
              Danger Zone
           </h3>
           <div className="glass-card p-4 border border-[var(--color-danger)] bg-[var(--color-danger-bg)]">
              <div className="flex items-center justify-between">
                 <div>
                    <p className="font-semibold text-[var(--color-danger)]">Log Out</p>
                    <p className="text-xs text-[var(--color-text-secondary)]">Securely end your session</p>
                 </div>
                 <button onClick={handleLogout} className="btn btn-danger btn-sm flex items-center gap-2">
                    <LogOut size={16} /> Log Out
                 </button>
              </div>
           </div>
        </section>

      </div>
    </div>
  );
};

export default SettingsPage;
