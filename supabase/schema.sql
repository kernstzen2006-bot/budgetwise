-- ============================================================
-- BudgetWise SA — Full Supabase Database Schema
-- ============================================================
-- Copy and paste this entire file into your Supabase SQL Editor
-- and click "Run" to create all tables, policies, and triggers.
-- ============================================================

-- ============================================================
-- 1. PROFILES (extends Supabase Auth users)
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  institution TEXT DEFAULT '',
  student_year TEXT DEFAULT '',
  income_type TEXT DEFAULT 'allowance' CHECK (income_type IN ('bursary', 'allowance', 'salary', 'part-time', 'nsfas')),
  savings_personality TEXT CHECK (savings_personality IN ('saver', 'spender', 'avoider', 'planner')),
  monthly_income NUMERIC(12,2) DEFAULT 0,
  payday_date INTEGER DEFAULT 25 CHECK (payday_date >= 1 AND payday_date <= 31),
  impulse_threshold NUMERIC(12,2) DEFAULT 500,
  theme TEXT DEFAULT 'dark' CHECK (theme IN ('dark', 'light')),
  pay_yourself_first_pct NUMERIC(5,2) DEFAULT 10,
  onboarding_completed BOOLEAN DEFAULT FALSE,
  xp INTEGER DEFAULT 0,
  level_title TEXT DEFAULT 'Broke Student',
  last_login_date DATE DEFAULT CURRENT_DATE,
  login_streak INTEGER DEFAULT 1,
  spending_streak INTEGER DEFAULT 0,
  best_spending_streak INTEGER DEFAULT 0,
  last_spending_check_date DATE DEFAULT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 2. TRANSACTIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  type TEXT NOT NULL CHECK (type IN ('income', 'expense', 'transfer')),
  category TEXT NOT NULL,
  note TEXT DEFAULT '',
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  receipt_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_date ON transactions(date);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_category ON transactions(category);

CREATE TRIGGER update_transactions_updated_at
  BEFORE UPDATE ON transactions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 3. BUDGETS
-- ============================================================
CREATE TABLE IF NOT EXISTS budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  month TEXT NOT NULL, -- format: 'YYYY-MM'
  category TEXT NOT NULL,
  budget_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (budget_amount >= 0),
  rollover_amount NUMERIC(12,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, month, category)
);

CREATE INDEX idx_budgets_user_month ON budgets(user_id, month);

CREATE TRIGGER update_budgets_updated_at
  BEFORE UPDATE ON budgets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 4. SAVINGS GOALS
-- ============================================================
CREATE TABLE IF NOT EXISTS savings_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  emoji TEXT DEFAULT '🎯',
  target_amount NUMERIC(12,2) NOT NULL CHECK (target_amount > 0),
  current_amount NUMERIC(12,2) DEFAULT 0 CHECK (current_amount >= 0),
  target_date DATE,
  cover_image_url TEXT,
  contribution_strategy TEXT DEFAULT 'manual' CHECK (contribution_strategy IN ('manual', 'auto_payday', 'round_up')),
  is_locked BOOLEAN DEFAULT FALSE,
  lock_until DATE,
  is_completed BOOLEAN DEFAULT FALSE,
  xp_milestones JSONB DEFAULT '{"25": false, "50": false, "75": false, "100": false}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_savings_goals_user_id ON savings_goals(user_id);

CREATE TRIGGER update_savings_goals_updated_at
  BEFORE UPDATE ON savings_goals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 5. SAVINGS CONTRIBUTIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS savings_contributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id UUID NOT NULL REFERENCES savings_goals(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount NUMERIC(12,2) NOT NULL CHECK (amount != 0),
  note TEXT DEFAULT '',
  type TEXT DEFAULT 'deposit' CHECK (type IN ('deposit', 'withdrawal')),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_savings_contributions_goal ON savings_contributions(goal_id);
CREATE INDEX idx_savings_contributions_user ON savings_contributions(user_id);

-- ============================================================
-- 6. DEBTS
-- ============================================================
CREATE TABLE IF NOT EXISTS debts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  total_amount NUMERIC(12,2) NOT NULL CHECK (total_amount > 0),
  remaining_amount NUMERIC(12,2) NOT NULL CHECK (remaining_amount >= 0),
  interest_rate NUMERIC(5,2) DEFAULT 0,
  monthly_payment NUMERIC(12,2) DEFAULT 0,
  payoff_method TEXT DEFAULT 'snowball' CHECK (payoff_method IN ('snowball', 'avalanche')),
  is_owed_to_me BOOLEAN DEFAULT FALSE, -- track money lent to friends
  debtor_name TEXT, -- who owes you / who you owe
  is_paid_off BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_debts_user_id ON debts(user_id);

CREATE TRIGGER update_debts_updated_at
  BEFORE UPDATE ON debts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 7. SUBSCRIPTIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  billing_cycle TEXT DEFAULT 'monthly' CHECK (billing_cycle IN ('weekly', 'monthly', 'yearly')),
  next_due_date DATE NOT NULL,
  category TEXT DEFAULT 'other',
  is_active BOOLEAN DEFAULT TRUE,
  last_used_at DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);

CREATE TRIGGER update_subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 8. WISHLIST ITEMS
-- ============================================================
CREATE TABLE IF NOT EXISTS wishlist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price NUMERIC(12,2) NOT NULL CHECK (price > 0),
  image_url TEXT,
  added_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ, -- 24-hour rule expiry
  purchased BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_wishlist_items_user_id ON wishlist_items(user_id);

-- ============================================================
-- 9. NOTIFICATION PREFERENCES
-- ============================================================
CREATE TABLE IF NOT EXISTS notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  payday_reminder BOOLEAN DEFAULT TRUE,
  low_balance_alert BOOLEAN DEFAULT TRUE,
  low_balance_threshold NUMERIC(12,2) DEFAULT 200,
  weekly_summary BOOLEAN DEFAULT TRUE,
  goal_milestones BOOLEAN DEFAULT TRUE,
  budget_alerts BOOLEAN DEFAULT TRUE,
  subscription_reminders BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER update_notification_preferences_updated_at
  BEFORE UPDATE ON notification_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Auto-create notification preferences on profile creation
CREATE OR REPLACE FUNCTION public.handle_new_profile_notifications()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.notification_preferences (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_profile_created_notifications ON public.profiles;
CREATE TRIGGER on_profile_created_notifications
  AFTER INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_profile_notifications();

-- ============================================================
-- 10. ROUND-UP JAR (spare change tracking)
-- ============================================================
CREATE TABLE IF NOT EXISTS round_up_jar (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  transaction_id UUID REFERENCES transactions(id) ON DELETE SET NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_round_up_jar_user_id ON round_up_jar(user_id);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE savings_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE savings_contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE debts ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE round_up_jar ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- TRANSACTIONS
CREATE POLICY "Users can view own transactions" ON transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own transactions" ON transactions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own transactions" ON transactions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own transactions" ON transactions FOR DELETE USING (auth.uid() = user_id);

-- BUDGETS
CREATE POLICY "Users can view own budgets" ON budgets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own budgets" ON budgets FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own budgets" ON budgets FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own budgets" ON budgets FOR DELETE USING (auth.uid() = user_id);

-- SAVINGS GOALS
CREATE POLICY "Users can view own savings goals" ON savings_goals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own savings goals" ON savings_goals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own savings goals" ON savings_goals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own savings goals" ON savings_goals FOR DELETE USING (auth.uid() = user_id);

-- SAVINGS CONTRIBUTIONS
CREATE POLICY "Users can view own contributions" ON savings_contributions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own contributions" ON savings_contributions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own contributions" ON savings_contributions FOR DELETE USING (auth.uid() = user_id);

-- DEBTS
CREATE POLICY "Users can view own debts" ON debts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own debts" ON debts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own debts" ON debts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own debts" ON debts FOR DELETE USING (auth.uid() = user_id);

-- SUBSCRIPTIONS
CREATE POLICY "Users can view own subscriptions" ON subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own subscriptions" ON subscriptions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own subscriptions" ON subscriptions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own subscriptions" ON subscriptions FOR DELETE USING (auth.uid() = user_id);

-- WISHLIST ITEMS
CREATE POLICY "Users can view own wishlist" ON wishlist_items FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own wishlist items" ON wishlist_items FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own wishlist items" ON wishlist_items FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own wishlist items" ON wishlist_items FOR DELETE USING (auth.uid() = user_id);

-- NOTIFICATION PREFERENCES
CREATE POLICY "Users can view own notification prefs" ON notification_preferences FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notification prefs" ON notification_preferences FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own notification prefs" ON notification_preferences FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ROUND-UP JAR
CREATE POLICY "Users can view own round-ups" ON round_up_jar FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own round-ups" ON round_up_jar FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own round-ups" ON round_up_jar FOR DELETE USING (auth.uid() = user_id);

-- ============================================================
-- ENABLE SUPABASE REALTIME
-- ============================================================
-- Enable realtime on key tables
ALTER PUBLICATION supabase_realtime ADD TABLE transactions;
ALTER PUBLICATION supabase_realtime ADD TABLE savings_goals;
ALTER PUBLICATION supabase_realtime ADD TABLE budgets;
ALTER PUBLICATION supabase_realtime ADD TABLE savings_contributions;

-- ============================================================
-- STORAGE BUCKET (for receipts & goal images)
-- ============================================================
-- Run these separately in Supabase Dashboard > Storage:
-- 1. Create a bucket called "receipts" (public: false)
-- 2. Create a bucket called "goal-images" (public: true)
-- 3. Create a bucket called "avatars" (public: true)
--
-- Or use the SQL below:
INSERT INTO storage.buckets (id, name, public) VALUES ('receipts', 'receipts', false) ON CONFLICT DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('goal-images', 'goal-images', true) ON CONFLICT DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true) ON CONFLICT DO NOTHING;

-- Storage policies
CREATE POLICY "Users can upload receipts" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'receipts' AND auth.uid()::text = (storage.foldername(name))[1]
);
CREATE POLICY "Users can view own receipts" ON storage.objects FOR SELECT USING (
  bucket_id = 'receipts' AND auth.uid()::text = (storage.foldername(name))[1]
);
CREATE POLICY "Users can delete own receipts" ON storage.objects FOR DELETE USING (
  bucket_id = 'receipts' AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Anyone can view goal images" ON storage.objects FOR SELECT USING (bucket_id = 'goal-images');
CREATE POLICY "Users can upload goal images" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'goal-images' AND auth.uid()::text = (storage.foldername(name))[1]
);
CREATE POLICY "Users can delete own goal images" ON storage.objects FOR DELETE USING (
  bucket_id = 'goal-images' AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Anyone can view avatars" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Users can upload avatars" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]
);
CREATE POLICY "Users can delete own avatars" ON storage.objects FOR DELETE USING (
  bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]
);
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

-- ============================================================
-- BudgetWise Gamification Update - No-Spend Days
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

-- ============================================================
-- BudgetWise Gamification Update - Monthly Report Cards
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
