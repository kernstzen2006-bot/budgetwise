// ============================================================
// BudgetWise SA — Mobile Bottom Navigation & More Sheet
// ============================================================
import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  CreditCard,
  PiggyBank,
  Target,
  BarChart3,
  Receipt,
  RefreshCw,
  Heart,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { PRIMARY_NAV_ITEMS, SECONDARY_NAV_ITEMS } from '../../lib/constants';
import useAuthStore from '../../stores/authStore';
import './Layout.css';

const iconMap = {
  LayoutDashboard: LayoutDashboard,
  CreditCard: CreditCard,
  PiggyBank: PiggyBank,
  Target: Target,
  BarChart3: BarChart3,
  Receipt: Receipt,
  RefreshCw: RefreshCw,
  Heart: Heart,
  Settings: Settings,
};

const BottomNav = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { profile, user, signOut } = useAuthStore();
  const navigate = useNavigate();

  const getInitials = () => {
    if (profile?.full_name) {
      return profile.full_name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    return user?.email?.[0]?.toUpperCase() || '?';
  };

  const handleSignOut = async () => {
    setIsMenuOpen(false);
    await signOut();
    navigate('/login');
  };

  // First 4 items from primary nav
  const mainNavItems = PRIMARY_NAV_ITEMS.slice(0, 4);
  
  // Reports (5th primary item) + all secondary items go to "More" sheet
  const moreNavItems = [
    PRIMARY_NAV_ITEMS[4], // Reports
    ...SECONDARY_NAV_ITEMS
  ];

  return (
    <>
      <nav className="bottom-nav">
        {mainNavItems.map((item) => {
          const Icon = iconMap[item.icon];
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `bottom-nav-item ${isActive ? 'active' : ''}`
              }
              end={item.path === '/'}
            >
              {Icon && <Icon size={22} className="bottom-nav-icon" />}
              <span className="bottom-nav-label">{item.label}</span>
            </NavLink>
          );
        })}

        {/* More Tab */}
        <button
          onClick={() => setIsMenuOpen(true)}
          className={`bottom-nav-item bottom-nav-more-btn ${isMenuOpen ? 'active' : ''}`}
          aria-label="More options"
        >
          <Menu size={22} className="bottom-nav-icon" />
          <span className="bottom-nav-label">More</span>
        </button>
      </nav>

      {/* Bottom Sheet Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <div className="mobile-sheet-overlay">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mobile-sheet-backdrop"
              onClick={() => setIsMenuOpen(false)}
            />

            {/* Sheet Panel */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 280 }}
              className="mobile-sheet-panel"
            >
              {/* Drag/Sleek Top Bar Indicator */}
              <div className="mobile-sheet-drag-handle" />

              {/* Sheet Header */}
              <div className="mobile-sheet-header">
                <div className="mobile-sheet-user">
                  <div className="mobile-sheet-avatar">{getInitials()}</div>
                  <div className="mobile-sheet-user-info">
                    <div className="mobile-sheet-user-name">
                      {profile?.full_name || 'Student'}
                    </div>
                    <div className="mobile-sheet-user-email">{user?.email}</div>
                  </div>
                </div>
                <button
                  onClick={() => setIsMenuOpen(false)}
                  className="mobile-sheet-close-btn"
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Navigation Grid */}
              <div className="mobile-sheet-content">
                <span className="mobile-sheet-section-label">All Features</span>
                <div className="mobile-sheet-grid">
                  {moreNavItems.map((item) => {
                    const Icon = iconMap[item.icon];
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={() => setIsMenuOpen(false)}
                        className={({ isActive }) =>
                          `mobile-sheet-grid-item ${isActive ? 'active' : ''}`
                        }
                      >
                        <div className="mobile-sheet-grid-icon-wrapper">
                          {Icon && <Icon size={22} />}
                        </div>
                        <span className="mobile-sheet-grid-label">{item.label}</span>
                      </NavLink>
                    );
                  })}
                </div>

                <div className="mobile-sheet-divider" />

                {/* Sign Out */}
                <button
                  onClick={handleSignOut}
                  className="mobile-sheet-logout-btn"
                >
                  <LogOut size={18} />
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default BottomNav;

