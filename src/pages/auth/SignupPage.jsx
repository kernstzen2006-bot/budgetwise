// ============================================================
// BudgetWise SA — Signup Page
// ============================================================
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User, ArrowRight, Check } from 'lucide-react';
import useAuthStore from '../../stores/authStore';
import toast from 'react-hot-toast';
import './Auth.css';

const SignupPage = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signUp } = useAuthStore();
  const navigate = useNavigate();

  const passwordChecks = [
    { label: 'At least 8 characters', valid: password.length >= 8 },
    { label: 'Contains a number', valid: /\d/.test(password) },
    { label: 'Passwords match', valid: password && confirmPassword && password === confirmPassword },
  ];

  const isFormValid =
    fullName &&
    email &&
    passwordChecks.every((c) => c.valid);

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!isFormValid) {
      toast.error('Please complete all fields correctly');
      return;
    }
    setIsSubmitting(true);

    const { error } = await signUp(email, password, fullName);

    if (error) {
      toast.error(error);
    } else {
      toast.success('Account created! 🎉 Let\'s set you up.');
      navigate('/onboarding');
    }
    setIsSubmitting(false);
  };

  return (
    <div className="auth-page">
      {/* Background effects */}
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
            Start your financial journey — free forever.
          </p>
        </div>

        {/* Signup Form */}
        <div className="glass-card auth-card">
          <form onSubmit={handleSignup} className="auth-form">
            <div className="input-group">
              <label className="input-label" htmlFor="signup-name">Full Name</label>
              <div className="input-with-icon">
                <User size={18} className="input-icon" />
                <input
                  id="signup-name"
                  type="text"
                  className="input input-has-icon"
                  placeholder="Your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="signup-email">Email</label>
              <div className="input-with-icon">
                <Mail size={18} className="input-icon" />
                <input
                  id="signup-email"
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
              <label className="input-label" htmlFor="signup-password">Password</label>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input
                  id="signup-password"
                  type="password"
                  className="input input-has-icon"
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="signup-confirm">Confirm Password</label>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input
                  id="signup-confirm"
                  type="password"
                  className="input input-has-icon"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                />
              </div>
            </div>

            {/* Password strength indicators */}
            {password && (
              <motion.div
                className="password-checks"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
              >
                {passwordChecks.map((check) => (
                  <div
                    key={check.label}
                    className={`password-check ${check.valid ? 'valid' : ''}`}
                  >
                    <Check size={14} />
                    <span>{check.label}</span>
                  </div>
                ))}
              </motion.div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-full"
              disabled={isSubmitting || !isFormValid}
            >
              {isSubmitting ? (
                <span className="btn-loading">Creating account...</span>
              ) : (
                <>
                  Create Account <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Login link */}
        <p className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default SignupPage;
