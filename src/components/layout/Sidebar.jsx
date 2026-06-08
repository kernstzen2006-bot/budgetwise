// ============================================================
// BudgetWise SA — Desktop Sidebar
// ============================================================
import { NavLink } from 'react-router-dom';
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
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import useAuthStore from '../../stores/authStore';
import { PRIMARY_NAV_ITEMS, SECONDARY_NAV_ITEMS } from '../../lib/constants';
import './Layout.css';

// Icon mapping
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

const Sidebar = ({ collapsed, onToggleCollapse }) => {
  const { profile, user, signOut } = useAuthStore();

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

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Collapse toggle */}
      <button
        className="sidebar-collapse-btn"
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {/* Brand */}
      <div className="sidebar-brand">
        {collapsed ? (
          <img 
            src="/pwa-192x192.png" 
            alt="BudgetWise SA" 
            className="sidebar-brand-icon-img"
          />
        ) : (
          <img 
            src="/logo.jpg" 
            alt="BudgetWise SA" 
            className="sidebar-brand-logo"
          />
        )}
      </div>

      {/* Primary Navigation */}
      <nav className="sidebar-nav">
        <span className="sidebar-section-label">Main</span>
        {PRIMARY_NAV_ITEMS.map((item) => {
          const Icon = iconMap[item.icon];
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
              end={item.path === '/'}
              title={item.label}
            >
              {Icon && <Icon size={20} className="sidebar-link-icon" />}
              <span className="sidebar-link-label">{item.label}</span>
            </NavLink>
          );
        })}

        <div className="sidebar-divider" />

        <span className="sidebar-section-label">More</span>
        {SECONDARY_NAV_ITEMS.map((item) => {
          const Icon = iconMap[item.icon];
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
              title={item.label}
            >
              {Icon && <Icon size={20} className="sidebar-link-icon" />}
              <span className="sidebar-link-label">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User / Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-user" onClick={signOut} title="Sign out">
          <div className="sidebar-avatar">{getInitials()}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">
              {profile?.full_name || 'Student'}
            </div>
            <div className="sidebar-user-email">{user?.email}</div>
          </div>
          <LogOut size={16} style={{ color: 'var(--color-text-tertiary)', flexShrink: 0 }} />
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
