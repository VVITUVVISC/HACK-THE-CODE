-- ============================================================================
-- HACK THE CODE — VVIT Council Intramurals
-- Complete PostgreSQL Schema, Constraints, Indexes, Views & RLS Policies
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper: updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. admin_users
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL DEFAULT 'VVIT Organizer',
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('owner', 'admin')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. events
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL DEFAULT 'HACK THE CODE',
  organization TEXT NOT NULL DEFAULT 'VVIT Council',
  category TEXT NOT NULL DEFAULT 'Intramurals — Technical Event',
  tagline TEXT NOT NULL DEFAULT 'Find the clues. Crack the code. Unlock the treasure.',
  secondary_tagline TEXT NOT NULL DEFAULT 'Three rounds. Two clues. One final challenge.',
  description TEXT NOT NULL,
  event_date DATE NOT NULL DEFAULT '2026-12-15',
  event_time TEXT NOT NULL DEFAULT '10:00 AM IST',
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  venue TEXT NOT NULL DEFAULT 'VVIT Innovation & Coding Lab',
  required_equipment TEXT NOT NULL DEFAULT 'Bring your own laptop (BYOL)',
  programming_language TEXT NOT NULL DEFAULT 'Python 3',
  participation_mode TEXT NOT NULL DEFAULT 'Individual',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. event_settings
CREATE TABLE IF NOT EXISTS public.event_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID UNIQUE NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  registration_open BOOLEAN NOT NULL DEFAULT TRUE,
  competition_status TEXT NOT NULL DEFAULT 'waiting'
    CHECK (competition_status IN ('waiting', 'live', 'paused', 'ended')),
  duration_minutes INTEGER NOT NULL DEFAULT 15 CHECK (duration_minutes >= 1 AND duration_minutes <= 180),
  max_participants INTEGER NOT NULL DEFAULT 500 CHECK (max_participants >= 1),
  max_attempts INTEGER NOT NULL DEFAULT 1 CHECK (max_attempts >= 1 AND max_attempts <= 5),
  hints_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  round1_points INTEGER NOT NULL DEFAULT 20 CHECK (round1_points >= 0),
  round2_points INTEGER NOT NULL DEFAULT 30 CHECK (round2_points >= 0),
  round3_points INTEGER NOT NULL DEFAULT 50 CHECK (round3_points >= 0),
  hint_penalty INTEGER NOT NULL DEFAULT 10 CHECK (hint_penalty >= 0),
  incorrect_penalty INTEGER NOT NULL DEFAULT 2 CHECK (incorrect_penalty >= 0),
  question_assignment_mode TEXT NOT NULL DEFAULT 'same'
    CHECK (question_assignment_mode IN ('same', 'random', 'random_by_difficulty')),
  selected_question_set_id UUID NULL,
  selected_difficulty TEXT NULL CHECK (selected_difficulty IN ('easy', 'medium', 'hard')),
  leaderboard_visible BOOLEAN NOT NULL DEFAULT TRUE,
  leaderboard_frozen BOOLEAN NOT NULL DEFAULT FALSE,
  results_published BOOLEAN NOT NULL DEFAULT FALSE,
  leaderboard_limit INTEGER NULL CHECK (leaderboard_limit IS NULL OR leaderboard_limit IN (3, 10)),
  require_name BOOLEAN NOT NULL DEFAULT FALSE,
  require_department BOOLEAN NOT NULL DEFAULT FALSE,
  require_college BOOLEAN NOT NULL DEFAULT FALSE,
  rules_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  faqs_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. question_sets
CREATE TABLE IF NOT EXISTS public.question_sets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  description TEXT NOT NULL DEFAULT '',
  programming_language TEXT NOT NULL DEFAULT 'python',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.event_settings
  ADD CONSTRAINT fk_event_settings_selected_set
  FOREIGN KEY (selected_question_set_id) REFERENCES public.question_sets(id) ON DELETE SET NULL;

-- 5. questions (Public-safe prompt content ONLY — never stores answers)
CREATE TABLE IF NOT EXISTS public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_set_id UUID NOT NULL REFERENCES public.question_sets(id) ON DELETE CASCADE,
  round_number INTEGER NOT NULL CHECK (round_number IN (1, 2, 3)),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT NULL,
  puzzle_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  answer_type TEXT NOT NULL CHECK (answer_type IN ('number', 'text', 'code')),
  hint_text TEXT NOT NULL DEFAULT '',
  hint_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  hint_penalty_override INTEGER NULL CHECK (hint_penalty_override IS NULL OR hint_penalty_override >= 0),
  points_override INTEGER NULL CHECK (points_override IS NULL OR points_override >= 0),
  incorrect_penalty_override INTEGER NULL CHECK (incorrect_penalty_override IS NULL OR incorrect_penalty_override >= 0),
  initial_code TEXT NULL,
  programming_language TEXT NOT NULL DEFAULT 'python',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (question_set_id, round_number)
);

-- 6. question_answers (STRICTLY PRIVATE — NO public RLS select policy!)
CREATE TABLE IF NOT EXISTS public.question_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID UNIQUE NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  correct_answer TEXT NOT NULL,
  accepted_alternatives JSONB NOT NULL DEFAULT '[]'::jsonb,
  clue_title TEXT NOT NULL,
  clue_text TEXT NOT NULL,
  explanation TEXT NOT NULL DEFAULT '',
  corrected_code TEXT NULL,
  expected_output TEXT NULL,
  hidden_test_cases JSONB NOT NULL DEFAULT '[]'::jsonb,
  target_line_number INTEGER NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. participants
CREATE TABLE IF NOT EXISTS public.participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  participant_code TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  roll_number TEXT NOT NULL,
  year_of_study TEXT NOT NULL CHECK (year_of_study IN ('1st Year', '2nd Year', '3rd Year', '4th Year')),
  full_name TEXT NULL,
  department TEXT NULL,
  college_name TEXT NULL,
  session_token_hash TEXT NOT NULL,
  is_disqualified BOOLEAN NOT NULL DEFAULT FALSE,
  disqualification_reason TEXT NULL,
  registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, roll_number),
  UNIQUE (event_id, email)
);

-- 8. participant_attempts
CREATE TABLE IF NOT EXISTS public.participant_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  participant_id UUID NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  question_set_id UUID NOT NULL REFERENCES public.question_sets(id) ON DELETE RESTRICT,
  attempt_number INTEGER NOT NULL DEFAULT 1 CHECK (attempt_number >= 1),
  status TEXT NOT NULL DEFAULT 'not_started'
    CHECK (status IN ('not_started', 'in_progress', 'completed', 'time_expired', 'disqualified')),
  current_round INTEGER NOT NULL DEFAULT 1 CHECK (current_round IN (1, 2, 3)),
  instructions_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  started_at TIMESTAMPTZ NULL,
  deadline_at TIMESTAMPTZ NULL,
  finished_at TIMESTAMPTZ NULL,
  total_score INTEGER NOT NULL DEFAULT 0 CHECK (total_score >= 0),
  hints_used_count INTEGER NOT NULL DEFAULT 0 CHECK (hints_used_count >= 0),
  incorrect_attempts_count INTEGER NOT NULL DEFAULT 0 CHECK (incorrect_attempts_count >= 0),
  completed_rounds INTEGER NOT NULL DEFAULT 0 CHECK (completed_rounds >= 0 AND completed_rounds <= 3),
  time_taken_seconds INTEGER NULL CHECK (time_taken_seconds IS NULL OR time_taken_seconds >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (participant_id, attempt_number)
);

-- 9. round_progress
CREATE TABLE IF NOT EXISTS public.round_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES public.participant_attempts(id) ON DELETE CASCADE,
  round_number INTEGER NOT NULL CHECK (round_number IN (1, 2, 3)),
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'locked'
    CHECK (status IN ('locked', 'unlocked', 'completed')),
  submitted_answer TEXT NULL,
  incorrect_attempts INTEGER NOT NULL DEFAULT 0 CHECK (incorrect_attempts >= 0),
  points_awarded INTEGER NOT NULL DEFAULT 0 CHECK (points_awarded >= 0),
  penalty_deducted INTEGER NOT NULL DEFAULT 0 CHECK (penalty_deducted >= 0),
  unlocked_at TIMESTAMPTZ NULL,
  completed_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (attempt_id, round_number)
);

-- 10. participant_clues
CREATE TABLE IF NOT EXISTS public.participant_clues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES public.participant_attempts(id) ON DELETE CASCADE,
  round_number INTEGER NOT NULL CHECK (round_number IN (1, 2)),
  clue_title TEXT NOT NULL,
  clue_text TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (attempt_id, round_number)
);

-- 11. hint_usage
CREATE TABLE IF NOT EXISTS public.hint_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES public.participant_attempts(id) ON DELETE CASCADE,
  round_number INTEGER NOT NULL CHECK (round_number IN (1, 2, 3)),
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE RESTRICT,
  penalty_applied INTEGER NOT NULL DEFAULT 10 CHECK (penalty_applied >= 0),
  used_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (attempt_id, round_number)
);

-- 12. code_submissions
CREATE TABLE IF NOT EXISTS public.code_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES public.participant_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE RESTRICT,
  submitted_code TEXT NOT NULL,
  submitted_word TEXT NOT NULL,
  stdout TEXT NULL,
  passed_hidden_tests BOOLEAN NOT NULL DEFAULT FALSE,
  test_results JSONB NOT NULL DEFAULT '[]'::jsonb,
  error_message TEXT NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. results
CREATE TABLE IF NOT EXISTS public.results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  attempt_id UUID UNIQUE NOT NULL REFERENCES public.participant_attempts(id) ON DELETE CASCADE,
  participant_id UUID UNIQUE NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  participant_code TEXT NOT NULL,
  total_score INTEGER NOT NULL DEFAULT 0 CHECK (total_score >= 0),
  completed_rounds INTEGER NOT NULL DEFAULT 0 CHECK (completed_rounds >= 0 AND completed_rounds <= 3),
  time_taken_seconds INTEGER NOT NULL DEFAULT 0 CHECK (time_taken_seconds >= 0),
  incorrect_attempts INTEGER NOT NULL DEFAULT 0 CHECK (incorrect_attempts >= 0),
  hints_used INTEGER NOT NULL DEFAULT 0 CHECK (hints_used >= 0),
  completion_status TEXT NOT NULL CHECK (completion_status IN ('completed', 'time_expired', 'disqualified')),
  finalized_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. announcements
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'success', 'urgent')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. admin_activity_logs
CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  target_type TEXT NULL,
  target_id TEXT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_participants_event_roll ON public.participants(event_id, roll_number);
CREATE INDEX IF NOT EXISTS idx_participants_event_email ON public.participants(event_id, email);
CREATE INDEX IF NOT EXISTS idx_attempts_participant ON public.participant_attempts(participant_id);
CREATE INDEX IF NOT EXISTS idx_attempts_status ON public.participant_attempts(status);
CREATE INDEX IF NOT EXISTS idx_round_progress_attempt ON public.round_progress(attempt_id);
CREATE INDEX IF NOT EXISTS idx_results_ranking ON public.results(
  event_id, total_score DESC, completed_rounds DESC, time_taken_seconds ASC, incorrect_attempts ASC, hints_used ASC
);
CREATE INDEX IF NOT EXISTS idx_admin_logs_created ON public.admin_activity_logs(created_at DESC);

-- Triggers for updated_at
CREATE TRIGGER trg_admin_users_updated BEFORE UPDATE ON public.admin_users FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_events_updated BEFORE UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_event_settings_updated BEFORE UPDATE ON public.event_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_question_sets_updated BEFORE UPDATE ON public.question_sets FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_questions_updated BEFORE UPDATE ON public.questions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_question_answers_updated BEFORE UPDATE ON public.question_answers FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_participants_updated BEFORE UPDATE ON public.participants FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_attempts_updated BEFORE UPDATE ON public.participant_attempts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_round_progress_updated BEFORE UPDATE ON public.round_progress FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_results_updated BEFORE UPDATE ON public.results FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_announcements_updated BEFORE UPDATE ON public.announcements FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Helper function: is_active_admin()
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE auth_user_id = auth.uid() AND is_active = TRUE
  );
$$;

-- Secure Public Leaderboard View (exposes ONLY approved anonymous fields)
CREATE OR REPLACE VIEW public.public_leaderboard
WITH (security_invoker = false)
AS
SELECT
  ROW_NUMBER() OVER (
    ORDER BY
      r.total_score DESC,
      r.completed_rounds DESC,
      r.time_taken_seconds ASC,
      r.incorrect_attempts ASC,
      r.hints_used ASC,
      r.finalized_at ASC
  )::INTEGER AS rank,
  r.participant_code AS anonymous_id,
  r.total_score,
  r.completed_rounds,
  r.time_taken_seconds,
  r.completion_status AS status,
  r.finalized_at
FROM public.results r
JOIN public.event_settings es ON es.event_id = r.event_id
WHERE r.completion_status <> 'disqualified'
  AND es.leaderboard_visible = TRUE;

GRANT SELECT ON public.public_leaderboard TO anon, authenticated;

-- Enable Row Level Security on ALL tables
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participant_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.round_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participant_clues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hint_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.code_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;

-- Public Read Policies ONLY for safe event metadata & active announcements
CREATE POLICY "Public can read active event" ON public.events
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Public can read safe event settings" ON public.event_settings
  FOR SELECT USING (TRUE);

CREATE POLICY "Public can read active announcements" ON public.announcements
  FOR SELECT USING (is_active = TRUE);

-- Admin Full Access Policies (via is_active_admin())
CREATE POLICY "Admins read admin_users" ON public.admin_users
  FOR SELECT USING (public.is_active_admin());

CREATE POLICY "Admins manage events" ON public.events
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage event_settings" ON public.event_settings
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage question_sets" ON public.question_sets
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage questions" ON public.questions
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage question_answers" ON public.question_answers
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage participants" ON public.participants
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage attempts" ON public.participant_attempts
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage round_progress" ON public.round_progress
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage participant_clues" ON public.participant_clues
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage hint_usage" ON public.hint_usage
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage code_submissions" ON public.code_submissions
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage results" ON public.results
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage announcements" ON public.announcements
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins read activity logs" ON public.admin_activity_logs
  FOR SELECT USING (public.is_active_admin());

-- Note: Participants interact ONLY through Edge Functions (using service role
-- after validating their cryptographic session token), ensuring participants
-- can never read question_answers, other participants' PII, or locked rounds.
