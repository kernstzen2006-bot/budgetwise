// ============================================================
// BudgetWise SA — Formatting Utilities
// ============================================================
import { format, formatDistanceToNow, differenceInDays, setDate, addMonths, isToday } from 'date-fns';

// ============================================================
// CURRENCY FORMATTING — South African Rands
// ============================================================
const zarFormatter = new Intl.NumberFormat('en-ZA', {
  style: 'currency',
  currency: 'ZAR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Format a number as South African Rands
 * @param {number} amount - The amount to format
 * @param {boolean} showSign - Whether to show +/- sign
 * @returns {string} Formatted string like "R 1 234,56"
 */
export const formatCurrency = (amount, showSign = false) => {
  if (amount === null || amount === undefined || isNaN(amount)) return 'R 0,00';

  const formatted = zarFormatter.format(Math.abs(amount));

  if (showSign) {
    return amount >= 0 ? `+${formatted}` : `-${formatted}`;
  }

  return amount < 0 ? `-${formatted}` : formatted;
};

/**
 * Format a compact currency (e.g., R1.2k, R45k)
 */
export const formatCurrencyCompact = (amount) => {
  if (amount >= 1000000) return `R ${(amount / 1000000).toFixed(1)}M`;
  if (amount >= 1000) return `R ${(amount / 1000).toFixed(1)}k`;
  return formatCurrency(amount);
};

// ============================================================
// DATE FORMATTING
// ============================================================

/**
 * Format a date in South African style
 * @param {string|Date} date
 * @param {string} formatStr - date-fns format string
 */
export const formatDate = (date, formatStr = 'dd MMM yyyy') => {
  if (!date) return '';
  try {
    return format(new Date(date), formatStr);
  } catch {
    return '';
  }
};

/**
 * Format a date relative to now (e.g., "2 hours ago", "yesterday")
 */
export const formatRelativeDate = (date) => {
  if (!date) return '';
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  } catch {
    return '';
  }
};

/**
 * Format date for display in transaction lists
 * Shows "Today", "Yesterday", or the formatted date
 */
export const formatTransactionDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const now = new Date();
  const diffDays = differenceInDays(now, d);

  if (isToday(d)) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return format(d, 'EEEE'); // Day name
  return format(d, 'dd MMM yyyy');
};

// ============================================================
// PAYDAY CALCULATIONS
// ============================================================

/**
 * Calculate days until next payday
 * @param {number} paydayDate - Day of month (default 25)
 * @returns {{ days: number, isPayday: boolean, nextPayday: Date }}
 */
export const getDaysUntilPayday = (paydayDate = 25) => {
  const today = new Date();
  const currentDay = today.getDate();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  let nextPayday;

  if (currentDay < paydayDate) {
    // Payday is this month
    nextPayday = new Date(currentYear, currentMonth, paydayDate);
  } else if (currentDay === paydayDate) {
    // It's payday!
    nextPayday = new Date(currentYear, currentMonth, paydayDate);
    return { days: 0, isPayday: true, nextPayday };
  } else {
    // Payday is next month
    nextPayday = setDate(addMonths(today, 1), paydayDate);
  }

  const days = differenceInDays(nextPayday, today);
  return { days, isPayday: days === 0, nextPayday };
};

/**
 * Get the current budget month string (YYYY-MM format)
 * Budget month starts on payday date
 */
export const getCurrentBudgetMonth = (paydayDate = 25) => {
  const today = new Date();
  const currentDay = today.getDate();

  // If we're before payday, we're still in the previous budget month
  if (currentDay < paydayDate) {
    const prevMonth = addMonths(today, -1);
    return format(prevMonth, 'yyyy-MM');
  }

  return format(today, 'yyyy-MM');
};

// ============================================================
// NUMBER FORMATTING
// ============================================================

/**
 * Format a percentage
 */
export const formatPercentage = (value, decimals = 0) => {
  if (value === null || value === undefined || isNaN(value)) return '0%';
  return `${value.toFixed(decimals)}%`;
};

/**
 * Clamp a value between min and max
 */
export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/**
 * Calculate round-up amount (rounds to nearest R10)
 */
export const calculateRoundUp = (amount) => {
  const rounded = Math.ceil(amount / 10) * 10;
  return rounded - amount;
};
