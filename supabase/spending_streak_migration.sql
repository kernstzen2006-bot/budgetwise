-- ============================================================
-- BudgetWise Gamification Update - Spending Streak
-- ============================================================
-- Copy and paste this file into your Supabase SQL Editor
-- and click "Run" to add spending streak columns to profiles.
-- ============================================================

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS spending_streak INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS best_spending_streak INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_spending_check_date DATE DEFAULT NULL;
