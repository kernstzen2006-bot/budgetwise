-- ============================================================
-- BudgetWise Gamification Update - Monthly Report Cards
-- ============================================================
-- Copy and paste this file into your Supabase SQL Editor
-- and click "Run" to create the monthly_report_cards table.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.monthly_report_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  month INTEGER NOT NULL CHECK (month >= 1 AND month <= 12),
  year INTEGER NOT NULL,
  overall_grade TEXT NOT NULL,
  category_grades JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, month, year)
);

CREATE INDEX IF NOT EXISTS idx_monthly_report_cards_user_id ON public.monthly_report_cards(user_id);
CREATE INDEX IF NOT EXISTS idx_monthly_report_cards_month_year ON public.monthly_report_cards(month, year);

-- Enable RLS
ALTER TABLE public.monthly_report_cards ENABLE ROW LEVEL SECURITY;

-- Add RLS Policies
CREATE POLICY "Users can view own report cards" ON public.monthly_report_cards FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own report cards" ON public.monthly_report_cards FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own report cards" ON public.monthly_report_cards FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own report cards" ON public.monthly_report_cards FOR DELETE USING (auth.uid() = user_id);
