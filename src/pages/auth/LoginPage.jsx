// ============================================================
// BudgetWise SA — Login Page
// ============================================================
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, Sparkles, Zap } from 'lucide-react';
import useAuthStore from '../../stores/authStore';
import toast from 'react-hot-toast';
import './Auth.css';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showMagicLink, setShowMagicLink] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signIn, signInWithMagicLink } = useAuthStore();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }
    setIsSubmitting(true);

    const { error } = await signIn(email, password);

    if (error) {
      toast.error(error);
    } else {
      toast.success('Welcome back! 💰');
      navigate('/');
    }
    setIsSubmitting(false);
  };

  const handleMagicLink = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email');
      return;
    }
    setIsSubmitting(true);

    const { error } = await signInWithMagicLink(email);

    if (error) {
      toast.error(error);
    } else {
      toast.success('Magic link sent! Check your email ✨');
    }
    setIsSubmitting(false);
  };

  return (
    <div className="auth-page">
      {/* Animated background elements */}
      <div className="auth-bg-effects">
        <div className="auth-bg-orb auth-bg-orb-1" />
        <div className="auth-bg-orb auth-bg-orb-2" />
        <div className="auth-bg-orb auth-bg-orb-3" />
        <div className="auth-bg-grid" />
      </div>

      <motion.div
        className="auth-container"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Logo & Header */}
        <div className="auth-header">
          <motion.img
            src="/logo.jpg"
            alt="BudgetWise SA"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            style={{ width: '100%', maxWidth: '240px', height: 'auto', marginBottom: '16px' }}
          />
          <p className="auth-subtitle">
            Your money, your rules. Built for SA students.
          </p>
        </div>

        {/* Login Form */}
        <div className="glass-card auth-card">
          {!showMagicLink ? (
            <form onSubmit={handleLogin} className="auth-form">
              <div className="input-group">
                <label className="input-label" htmlFor="login-email">Email</label>
                <div className="input-with-icon">
                  <Mail size={18} className="input-icon" />
                  <input
                    id="login-email"
                    type="email"
                    className="input input-has-icon"
                    placeholder="you@university.ac.za"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label" htmlFor="login-password">Password</label>
                <div className="input-with-icon">
                  <Lock size={18} className="input-icon" />
                  <input
                    id="login-password"
                    type="password"
                    className="input input-has-icon"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <span className="btn-loading">Signing in...</span>
                ) : (
                  <>
                    Sign In <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleMagicLink} className="auth-form">
              <div className="magic-link-header">
                <Sparkles size={24} className="magic-link-icon" />
                <p>Enter your email and we'll send you a magic link to sign in — no password needed.</p>
              </div>

              <div className="input-group">
                <label className="input-label" htmlFor="magic-email">Email</label>
                <div className="input-with-icon">
                  <Mail size={18} className="input-icon" />
                  <input
                    id="magic-email"
                    type="email"
                    className="input input-has-icon"
                    placeholder="you@university.ac.za"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <span className="btn-loading">Sending...</span>
                ) : (
                  <>
                    Send Magic Link <Sparkles size={18} />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Divider */}
          <div className="auth-divider">
            <span>or</span>
          </div>

          {/* Toggle magic link / password */}
          <button
            className="btn btn-ghost btn-full"
            onClick={() => setShowMagicLink(!showMagicLink)}
            type="button"
          >
            {showMagicLink ? (
              <>
                <Lock size={16} /> Sign in with password
              </>
            ) : (
              <>
                <Zap size={16} /> Sign in with magic link
              </>
            )}
          </button>
        </div>

        {/* Sign up link */}
        <p className="auth-footer">
          Don't have an account?{' '}
          <Link to="/signup" className="auth-link">
            Create one — it's free
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default LoginPage;
