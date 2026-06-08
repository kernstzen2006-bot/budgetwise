// ============================================================
// BudgetWise SA — Onboarding / Profile Setup Page
// ============================================================
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Check } from 'lucide-react';
import useAuthStore from '../../stores/authStore';
import {
  INCOME_TYPES,
  SAVINGS_QUIZ_QUESTIONS,
  SAVINGS_PERSONALITIES,
} from '../../lib/constants';
import toast from 'react-hot-toast';
import './Auth.css';

const TOTAL_STEPS = 4; // Profile → Income → Quiz → Result

const OnboardingPage = () => {
  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { updateProfile } = useAuthStore();
  const navigate = useNavigate();

  // Step 1: Profile
  const [institution, setInstitution] = useState('');
  const [studentYear, setStudentYear] = useState('');

  // Step 2: Income
  const [incomeType, setIncomeType] = useState('');
  const [monthlyIncome, setMonthlyIncome] = useState('');

  // Step 3: Quiz
  const [quizAnswers, setQuizAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);

  // Determine personality from quiz
  const getPersonality = () => {
    const counts = { saver: 0, spender: 0, avoider: 0, planner: 0 };
    Object.values(quizAnswers).forEach((type) => {
      counts[type] = (counts[type] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  };

  const handleNext = () => {
    if (step < TOTAL_STEPS - 1) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleQuizAnswer = (questionId, type) => {
    setQuizAnswers({ ...quizAnswers, [questionId]: type });

    // Auto-advance quiz questions
    if (currentQuestion < SAVINGS_QUIZ_QUESTIONS.length - 1) {
      setTimeout(() => setCurrentQuestion(currentQuestion + 1), 300);
    }
  };

  const handleComplete = async () => {
    setIsSubmitting(true);
    const personality = getPersonality();

    const { error } = await updateProfile({
      institution,
      student_year: studentYear,
      income_type: incomeType,
      monthly_income: parseFloat(monthlyIncome) || 0,
      savings_personality: personality,
      onboarding_completed: true,
    });

    if (error) {
      toast.error('Something went wrong. Please try again.');
    } else {
      toast.success("You're all set! Let's manage that money 💰");
      navigate('/');
    }
    setIsSubmitting(false);
  };

  const slideVariants = {
    enter: { x: 50, opacity: 0 },
    center: { x: 0, opacity: 1 },
    exit: { x: -50, opacity: 0 },
  };

  const personality = Object.keys(quizAnswers).length === SAVINGS_QUIZ_QUESTIONS.length
    ? getPersonality()
    : null;

  return (
    <div className="onboarding-page">
      <div className="auth-bg-effects">
        <div className="auth-bg-orb auth-bg-orb-1" />
        <div className="auth-bg-orb auth-bg-orb-2" />
        <div className="auth-bg-grid" />
      </div>

      <div className="onboarding-container">
        {/* Progress bar */}
        <div className="onboarding-progress">
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <div
              key={i}
              className={`onboarding-progress-step ${
                i < step ? 'completed' : i === step ? 'active' : ''
              }`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="glass-card onboarding-card">
              {/* ==================== STEP 0: Profile ==================== */}
              {step === 0 && (
                <>
                  <div className="onboarding-step-header">
                    <div className="onboarding-step-emoji">🎓</div>
                    <h2 className="onboarding-step-title">About You</h2>
                    <p className="onboarding-step-desc">
                      Tell us a bit about yourself so we can personalise your experience.
                    </p>
                  </div>

                  <div className="auth-form">
                    <div className="input-group">
                      <label className="input-label" htmlFor="institution">
                        University / Institution
                      </label>
                      <input
                        id="institution"
                        type="text"
                        className="input"
                        placeholder="e.g. University of Cape Town"
                        value={institution}
                        onChange={(e) => setInstitution(e.target.value)}
                      />
                    </div>

                    <div className="input-group">
                      <label className="input-label">Year of Study</label>
                      <div className="selection-grid">
                        {['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgrad', 'Other'].map(
                          (year) => (
                            <button
                              key={year}
                              type="button"
                              className={`selection-option ${studentYear === year ? 'selected' : ''}`}
                              onClick={() => setStudentYear(year)}
                            >
                              <span className="selection-option-label">{year}</span>
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ==================== STEP 1: Income ==================== */}
              {step === 1 && (
                <>
                  <div className="onboarding-step-header">
                    <div className="onboarding-step-emoji">💰</div>
                    <h2 className="onboarding-step-title">Your Income</h2>
                    <p className="onboarding-step-desc">
                      How does money come in? This helps us set up your budget.
                    </p>
                  </div>

                  <div className="auth-form">
                    <div className="input-group">
                      <label className="input-label">Primary Income Source</label>
                      <div className="selection-grid">
                        {INCOME_TYPES.map((type) => (
                          <button
                            key={type.value}
                            type="button"
                            className={`selection-option ${incomeType === type.value ? 'selected' : ''}`}
                            onClick={() => setIncomeType(type.value)}
                          >
                            <span className="selection-option-label">{type.label}</span>
                            <span className="selection-option-desc">{type.description}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="input-group">
                      <label className="input-label" htmlFor="monthly-income">
                        Monthly Income (approx.)
                      </label>
                      <div className="input-with-icon">
                        <span
                          className="input-icon"
                          style={{ fontWeight: 700, fontSize: '1rem', fontFamily: 'var(--font-body)' }}
                        >
                          R
                        </span>
                        <input
                          id="monthly-income"
                          type="number"
                          className="input input-has-icon"
                          placeholder="5 000"
                          value={monthlyIncome}
                          onChange={(e) => setMonthlyIncome(e.target.value)}
                          min="0"
                          step="100"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ==================== STEP 2: Savings Quiz ==================== */}
              {step === 2 && (
                <>
                  <div className="onboarding-step-header">
                    <div className="onboarding-step-emoji">🧠</div>
                    <h2 className="onboarding-step-title">Money Personality</h2>
                    <p className="onboarding-step-desc">
                      Quick 5-question quiz — we'll customise the app for your style.
                    </p>
                  </div>

                  <div>
                    <p
                      style={{
                        fontSize: '0.75rem',
                        color: 'var(--color-text-tertiary)',
                        marginBottom: '12px',
                        textAlign: 'center',
                      }}
                    >
                      Question {currentQuestion + 1} of {SAVINGS_QUIZ_QUESTIONS.length}
                    </p>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentQuestion}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                      >
                        <p
                          style={{
                            fontWeight: 600,
                            marginBottom: '16px',
                            fontSize: '1rem',
                            textAlign: 'center',
                          }}
                        >
                          {SAVINGS_QUIZ_QUESTIONS[currentQuestion].question}
                        </p>

                        <div className="quiz-options">
                          {SAVINGS_QUIZ_QUESTIONS[currentQuestion].options.map((option) => (
                            <button
                              key={option.text}
                              type="button"
                              className={`quiz-option ${
                                quizAnswers[SAVINGS_QUIZ_QUESTIONS[currentQuestion].id] ===
                                option.type
                                  ? 'selected'
                                  : ''
                              }`}
                              onClick={() =>
                                handleQuizAnswer(
                                  SAVINGS_QUIZ_QUESTIONS[currentQuestion].id,
                                  option.type
                                )
                              }
                            >
                              <span className="quiz-radio" />
                              {option.text}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    </AnimatePresence>

                    {/* Quiz navigation dots */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'center',
                        gap: '8px',
                        marginTop: '20px',
                      }}
                    >
                      {SAVINGS_QUIZ_QUESTIONS.map((q, i) => (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setCurrentQuestion(i)}
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            border: 'none',
                            cursor: 'pointer',
                            background:
                              i === currentQuestion
                                ? 'var(--color-accent)'
                                : quizAnswers[q.id]
                                ? 'var(--color-text-secondary)'
                                : 'var(--color-bg-elevated)',
                            transition: 'all 0.2s',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* ==================== STEP 3: Result ==================== */}
              {step === 3 && personality && (
                <>
                  <div className="personality-result">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 200 }}
                      style={{ fontSize: '3rem' }}
                    >
                      {personality === 'saver' && '💰'}
                      {personality === 'spender' && '🛍️'}
                      {personality === 'avoider' && '🙈'}
                      {personality === 'planner' && '📋'}
                    </motion.div>
                    <h2 className="personality-title">
                      {SAVINGS_PERSONALITIES[personality].title}
                    </h2>
                    <p className="personality-desc">
                      {SAVINGS_PERSONALITIES[personality].description}
                    </p>
                    <div className="personality-tips">
                      {SAVINGS_PERSONALITIES[personality].tips.map((tip) => (
                        <div key={tip} className="personality-tip">
                          {tip}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Navigation buttons */}
              <div className="onboarding-actions">
                {step > 0 && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleBack}
                  >
                    <ArrowLeft size={16} /> Back
                  </button>
                )}

                {step < TOTAL_STEPS - 1 ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleNext}
                    disabled={
                      (step === 2 &&
                        Object.keys(quizAnswers).length < SAVINGS_QUIZ_QUESTIONS.length)
                    }
                  >
                    Next <ArrowRight size={16} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleComplete}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Setting up...' : (
                      <>
                        Let's Go! <Check size={16} />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default OnboardingPage;
