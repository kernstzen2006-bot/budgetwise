-- ============================================================
-- BudgetWise Gamification Update - Weekly Challenges
-- ============================================================
-- Copy and paste this file into your Supabase SQL Editor
-- and click "Run" to create the weekly_challenges table.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.weekly_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  week_start_date DATE NOT NULL,
  challenge_type TEXT NOT NULL,
  target_value NUMERIC DEFAULT 0,
  current_value NUMERIC DEFAULT 0,
  completed BOOLEAN DEFAULT FALSE,
  xp_reward INTEGER DEFAULT 150,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, week_start_date, challenge_type)
);

CREATE INDEX IF NOT EXISTS idx_weekly_challenges_user_id ON public.weekly_challenges(user_id);
CREATE INDEX IF NOT EXISTS idx_weekly_challenges_week_start ON public.weekly_challenges(week_start_date);

-- Enable RLS
ALTER TABLE public.weekly_challenges ENABLE ROW LEVEL SECURITY;

-- Add RLS Policies
CREATE POLICY "Users can view own weekly challenges" ON public.weekly_challenges FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own weekly challenges" ON public.weekly_challenges FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own weekly challenges" ON public.weekly_challenges FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own weekly challenges" ON public.weekly_challenges FOR DELETE USING (auth.uid() = user_id);

-- Trigger for updated_at (if not already handled by another script)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_weekly_challenges_updated_at') THEN
    CREATE TRIGGER update_weekly_challenges_updated_at
      BEFORE UPDATE ON public.weekly_challenges
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;
