// ============================================================
// BudgetWise SA — Constants & Configuration
// ============================================================

// Default payday date (25th of every month — SA standard)
export const DEFAULT_PAYDAY_DATE = 25;

// ============================================================
// EXPENSE CATEGORIES
// ============================================================
export const EXPENSE_CATEGORIES = [
  { id: 'food', label: 'Food & Groceries', emoji: '🍔', color: '#FF6B6B' },
  { id: 'transport', label: 'Transport', emoji: '🚌', color: '#4ECDC4' },
  { id: 'tuition', label: 'Tuition & Fees', emoji: '🎓', color: '#45B7D1' },
  { id: 'textbooks', label: 'Textbooks & Stationery', emoji: '📚', color: '#96CEB4' },
  { id: 'rent', label: 'Rent & Accommodation', emoji: '🏠', color: '#FFEAA7' },
  { id: 'utilities', label: 'Utilities', emoji: '💡', color: '#DDA0DD' },
  { id: 'clothing', label: 'Clothing', emoji: '👕', color: '#98D8C8' },
  { id: 'health', label: 'Health', emoji: '💊', color: '#F7DC6F' },
  { id: 'airtime', label: 'Airtime & Data', emoji: '📱', color: '#BB8FCE' },
  { id: 'entertainment', label: 'Entertainment', emoji: '🎮', color: '#85C1E9' },
  { id: 'coffee', label: 'Coffee & Eating Out', emoji: '☕', color: '#D2B48C' },
  { id: 'gym', label: 'Gym & Sport', emoji: '🏋️', color: '#82E0AA' },
  { id: 'grooming', label: 'Grooming', emoji: '💈', color: '#F1948A' },
  { id: 'gifts', label: 'Gifts', emoji: '🎁', color: '#AED6F1' },
  { id: 'other_expense', label: 'Other', emoji: '💸', color: '#BDC3C7' },
];

// ============================================================
// INCOME CATEGORIES
// ============================================================
export const INCOME_CATEGORIES = [
  { id: 'allowance', label: 'Allowance', emoji: '💰', color: '#00E676' },
  { id: 'bursary', label: 'Bursary/NSFAS', emoji: '🎓', color: '#69F0AE' },
  { id: 'salary', label: 'Salary', emoji: '💼', color: '#00C853' },
  { id: 'side_hustle', label: 'Side Hustle', emoji: '🤝', color: '#76FF03' },
  { id: 'gift_money', label: 'Gift Money', emoji: '🎁', color: '#B2FF59' },
  { id: 'other_income', label: 'Other Income', emoji: '💳', color: '#CCFF90' },
];

// Combined for lookups
export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export const getCategoryById = (id) =>
  ALL_CATEGORIES.find((c) => c.id === id) || {
    id: 'unknown',
    label: 'Unknown',
    emoji: '❓',
    color: '#BDC3C7',
  };

// ============================================================
// INCOME TYPES (for profile setup)
// ============================================================
export const INCOME_TYPES = [
  { value: 'bursary', label: 'Bursary', description: 'NSFAS, Funza Lushaka, etc.' },
  { value: 'allowance', label: 'Family Allowance', description: 'Monthly support from family' },
  { value: 'salary', label: 'Salary', description: 'Full-time or part-time job' },
  { value: 'part-time', label: 'Part-Time Work', description: 'Casual or freelance work' },
  { value: 'nsfas', label: 'NSFAS', description: 'National Student Financial Aid' },
];

// ============================================================
// SAVINGS PERSONALITY QUIZ
// ============================================================
export const SAVINGS_QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "When you get money, what's your first instinct?",
    options: [
      { text: 'Put some away immediately', type: 'saver' },
      { text: 'Think about what I want to buy', type: 'spender' },
      { text: "I try not to think about money", type: 'avoider' },
      { text: 'Make a plan for how to use it', type: 'planner' },
    ],
  },
  {
    id: 2,
    question: "It's the end of the month and you have R200 left. You...",
    options: [
      { text: 'Save it for next month', type: 'saver' },
      { text: 'Treat myself — I earned it', type: 'spender' },
      { text: "Don't really check my balance", type: 'avoider' },
      { text: 'Check if it fits my budget plan', type: 'planner' },
    ],
  },
  {
    id: 3,
    question: 'Your friend asks you to split a R500 dinner bill. You...',
    options: [
      { text: "Say I'd rather eat at home", type: 'saver' },
      { text: "I'm in! YOLO", type: 'spender' },
      { text: 'Feel stressed but agree', type: 'avoider' },
      { text: 'Check my entertainment budget first', type: 'planner' },
    ],
  },
  {
    id: 4,
    question: 'How do you feel about checking your bank balance?',
    options: [
      { text: 'Love it — seeing savings grow is satisfying', type: 'saver' },
      { text: 'Only when I need to buy something', type: 'spender' },
      { text: 'Anxious — I avoid it', type: 'avoider' },
      { text: 'I check it regularly as part of my routine', type: 'planner' },
    ],
  },
  {
    id: 5,
    question: 'What motivates you most about money?',
    options: [
      { text: 'Security and having a safety net', type: 'saver' },
      { text: 'Freedom to enjoy life now', type: 'spender' },
      { text: "I just don't want to worry about it", type: 'avoider' },
      { text: 'Reaching my financial goals step by step', type: 'planner' },
    ],
  },
];

export const SAVINGS_PERSONALITIES = {
  saver: {
    title: 'The Saver 💰',
    description:
      "You're naturally good with money! You find satisfaction in watching your savings grow. BudgetWise will help you optimize your saving strategy and reach goals faster.",
    tone: 'encouraging',
    tips: [
      'Set stretch savings goals to challenge yourself',
      'Try the round-up jar for effortless extra savings',
      "Remember it's okay to enjoy your money sometimes too",
    ],
  },
  spender: {
    title: 'The Spender 🛍️',
    description:
      "You love enjoying life — and there's nothing wrong with that! BudgetWise will help you find the balance between enjoying today and building tomorrow.",
    tone: 'supportive',
    tips: [
      'The 24-hour rule will be your best friend',
      'Set a fun money budget so you can spend guilt-free',
      'Use savings goals with photos to visualize what you\'re working towards',
    ],
  },
  avoider: {
    title: 'The Avoider 🙈',
    description:
      "Money stuff makes you nervous — that's more common than you think. BudgetWise keeps things simple, visual, and stress-free so you can take control without the anxiety.",
    tone: 'gentle',
    tips: [
      'Start small — even tracking R50 a week is progress',
      'The dashboard gives you a quick snapshot so you don\'t have to dig',
      'Set up automatic savings so it happens without thinking',
    ],
  },
  planner: {
    title: 'The Planner 📋',
    description:
      "You're organized and strategic. BudgetWise gives you all the tools and data you need to execute your financial plans with precision.",
    tone: 'analytical',
    tips: [
      'Use the budget system to allocate every rand',
      'The analytics page will be your favourite',
      'Set up the envelope system for maximum control',
    ],
  },
};

// ============================================================
// FINANCIAL HEALTH SCORE WEIGHTS
// ============================================================
export const HEALTH_SCORE_WEIGHTS = {
  savingsRate: 0.3, // 30%
  budgetAdherence: 0.25, // 25%
  debtToIncome: 0.2, // 20%
  emergencyFund: 0.15, // 15%
  streakConsistency: 0.1, // 10%
};

// ============================================================
// NAVIGATION ITEMS
// ============================================================
export const PRIMARY_NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: 'LayoutDashboard', emoji: '🏠' },
  { path: '/transactions', label: 'Transactions', icon: 'CreditCard', emoji: '💳' },
  { path: '/budget', label: 'Budget', icon: 'PiggyBank', emoji: '💰' },
  { path: '/savings', label: 'Savings', icon: 'Target', emoji: '🐷' },
  { path: '/reports', label: 'Reports', icon: 'BarChart3', emoji: '📊' },
];

export const SECONDARY_NAV_ITEMS = [
  { path: '/debts', label: 'Debts', icon: 'Receipt', emoji: '📝' },
  { path: '/subscriptions', label: 'Subscriptions', icon: 'RefreshCw', emoji: '🔄' },
  { path: '/wishlist', label: 'Wishlist', icon: 'Heart', emoji: '❤️' },
  { path: '/settings', label: 'Settings', icon: 'Settings', emoji: '⚙️' },
];
