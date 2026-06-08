// ============================================================
// BudgetWise SA — Protected Route Component
// ============================================================
import { Navigate, useLocation } from 'react-router-dom';
import useAuthStore from '../../stores/authStore';

const ProtectedRoute = ({ children }) => {
  const { user, loading, profile } = useAuthStore();
  const location = useLocation();

  // Show loading screen while checking auth
  if (loading) {
    return (
      <div className="auth-loading">
        <div className="auth-loading-inner">
          <img 
            src="/icon.jpg" 
            alt="BudgetWise SA Loading" 
            className="auth-loading-logo" 
            style={{ width: '64px', height: '64px', borderRadius: '16px', objectFit: 'contain' }}
          />
          <div className="loading-dots" style={{ marginTop: '12px' }}>
            <span className="loading-dot" />
            <span className="loading-dot" />
            <span className="loading-dot" />
          </div>
        </div>
        <style>{`
          .auth-loading {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            background: var(--color-bg-primary);
          }
          .auth-loading-inner {
            text-align: center;
          }
          .auth-loading-logo {
            font-size: 3rem;
            animation: float 2s ease-in-out infinite;
          }
          .loading-dots {
            display: flex;
            gap: 6px;
            justify-content: center;
          }
          .loading-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--color-accent);
            animation: pulse-glow 1.4s ease-in-out infinite;
          }
          .loading-dot:nth-child(2) { animation-delay: 0.2s; }
          .loading-dot:nth-child(3) { animation-delay: 0.4s; }
        `}</style>
      </div>
    );
  }

  // Not authenticated — redirect to login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Authenticated but hasn't completed onboarding
  if (user && profile && !profile.onboarding_completed && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
};

export default ProtectedRoute;
