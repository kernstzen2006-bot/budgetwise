// ============================================================
// BudgetWise SA — Mobile Bottom Navigation
// ============================================================
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CreditCard,
  PiggyBank,
  Target,
  BarChart3,
} from 'lucide-react';
import { PRIMARY_NAV_ITEMS } from '../../lib/constants';
import './Layout.css';

const iconMap = {
  LayoutDashboard: LayoutDashboard,
  CreditCard: CreditCard,
  PiggyBank: PiggyBank,
  Target: Target,
  BarChart3: BarChart3,
};

const BottomNav = () => {
  return (
    <nav className="bottom-nav">
      {PRIMARY_NAV_ITEMS.map((item) => {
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
    </nav>
  );
};

export default BottomNav;
