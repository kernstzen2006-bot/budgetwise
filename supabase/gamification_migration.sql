-- ============================================================
-- BudgetWise Gamification Update - Financial XP System
-- ============================================================
-- Copy and paste this file into your Supabase SQL Editor
-- and click "Run" to update your existing tables.
-- ============================================================

-- 1. Add Gamification columns to profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS xp INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS level_title TEXT DEFAULT 'Broke Student',
ADD COLUMN IF NOT EXISTS last_login_date DATE DEFAULT CURRENT_DATE,
ADD COLUMN IF NOT EXISTS login_streak INTEGER DEFAULT 1;

-- 2. Add xp_milestones to savings_goals
ALTER TABLE public.savings_goals
ADD COLUMN IF NOT EXISTS xp_milestones JSONB DEFAULT '{"25": false, "50": false, "75": false, "100": false}'::jsonb;

-- Ensure existing profiles have default values for the new columns
UPDATE public.profiles
SET 
  xp = 0,
  level_title = 'Broke Student',
  last_login_date = CURRENT_DATE,
  login_streak = 1
WHERE xp IS NULL;

-- Ensure existing savings goals have default milestones
UPDATE public.savings_goals
SET xp_milestones = '{"25": false, "50": false, "75": false, "100": false}'::jsonb
WHERE xp_milestones IS NULL;
