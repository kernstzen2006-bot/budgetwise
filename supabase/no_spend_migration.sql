-- ============================================================
-- BudgetWise Gamification Update - No-Spend Days
-- ============================================================
-- Copy and paste this file into your Supabase SQL Editor
-- and click "Run" to create the no_spend_days table.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.no_spend_days (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  is_no_spend BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

CREATE INDEX IF NOT EXISTS idx_no_spend_days_user_id ON public.no_spend_days(user_id);
CREATE INDEX IF NOT EXISTS idx_no_spend_days_date ON public.no_spend_days(date);

-- Enable RLS
ALTER TABLE public.no_spend_days ENABLE ROW LEVEL SECURITY;

-- Add RLS Policies
CREATE POLICY "Users can view own no spend days" ON public.no_spend_days FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own no spend days" ON public.no_spend_days FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own no spend days" ON public.no_spend_days FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own no spend days" ON public.no_spend_days FOR DELETE USING (auth.uid() = user_id);
