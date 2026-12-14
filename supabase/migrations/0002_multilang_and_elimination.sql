-- ============================================================================
-- HACK THE CODE — Additive Migration 0002
-- Multi-Language Support (C / Java / Python) + Section 10A Single-Attempt Elimination
-- + Atomic Submission Reservation + Audited Admin Resets
-- Non-destructive: preserves all existing tables and participant attempts.
-- ============================================================================

-- 1. Event settings: language configuration & Section 10A toggle
ALTER TABLE public.event_settings
  ADD COLUMN IF NOT EXISTS enabled_languages JSONB NOT NULL DEFAULT '["c","java","python"]'::jsonb,
  ADD COLUMN IF NOT EXISTS single_attempt_elimination BOOLEAN NOT NULL DEFAULT TRUE;

-- 2. Participants: track last selected language on profile for resume flows
ALTER TABLE public.participants
  ADD COLUMN IF NOT EXISTS preferred_language TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'participants_preferred_language_check'
  ) THEN
    ALTER TABLE public.participants
      ADD CONSTRAINT participants_preferred_language_check
      CHECK (preferred_language IS NULL OR preferred_language IN ('c', 'java', 'python'));
  END IF;
END $$;

-- 3. Participant attempts: selected language lock + elimination metadata
ALTER TABLE public.participant_attempts
  ADD COLUMN IF NOT EXISTS selected_language TEXT,
  ADD COLUMN IF NOT EXISTS language_locked BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS language_selected_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS eliminated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS eliminated_round INTEGER,
  ADD COLUMN IF NOT EXISTS elimination_reason TEXT,
  ADD COLUMN IF NOT EXISTS elapsed_time_at_finish INTEGER;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'participant_attempts_selected_language_check'
  ) THEN
    ALTER TABLE public.participant_attempts
      ADD CONSTRAINT participant_attempts_selected_language_check
      CHECK (selected_language IS NULL OR selected_language IN ('c', 'java', 'python'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'participant_attempts_eliminated_round_check'
  ) THEN
    ALTER TABLE public.participant_attempts
      ADD CONSTRAINT participant_attempts_eliminated_round_check
      CHECK (eliminated_round IS NULL OR eliminated_round BETWEEN 1 AND 3);
  END IF;
END $$;

ALTER TABLE public.participant_attempts
  DROP CONSTRAINT IF EXISTS participant_attempts_attempt_status_check;

ALTER TABLE public.participant_attempts
  ADD CONSTRAINT participant_attempts_attempt_status_check
  CHECK (attempt_status IN ('not_started', 'in_progress', 'completed', 'time_expired', 'eliminated', 'disqualified'));

-- 4. Questions & private answers: C / Java / Python variants + Round 2 operator/remainder
ALTER TABLE public.questions
  ADD COLUMN IF NOT EXISTS language_variants JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.question_answers
  ADD COLUMN IF NOT EXISTS operator_answers JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS remainder_answers JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS language_answers JSONB NOT NULL DEFAULT '{}'::jsonb;

-- 5. Round progress & code submissions: atomic single-submission reservation & audit
ALTER TABLE public.round_progress
  ADD COLUMN IF NOT EXISTS submission_id TEXT,
  ADD COLUMN IF NOT EXISTS submission_status TEXT NOT NULL DEFAULT 'idle',
  ADD COLUMN IF NOT EXISTS server_received_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS submitted_operator TEXT,
  ADD COLUMN IF NOT EXISTS submitted_remainder TEXT,
  ADD COLUMN IF NOT EXISTS submitted_snapshot JSONB;

ALTER TABLE public.round_progress
  DROP CONSTRAINT IF EXISTS round_progress_submission_status_check;

ALTER TABLE public.round_progress
  ADD CONSTRAINT round_progress_submission_status_check
  CHECK (submission_status IN ('idle', 'reserved', 'passed', 'failed', 'pending_review', 'time_expired'));

CREATE UNIQUE INDEX IF NOT EXISTS idx_round_progress_submission_id
  ON public.round_progress(submission_id)
  WHERE submission_id IS NOT NULL;

ALTER TABLE public.code_submissions
  ADD COLUMN IF NOT EXISTS submission_id TEXT,
  ADD COLUMN IF NOT EXISTS submission_status TEXT NOT NULL DEFAULT 'evaluated',
  ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'python',
  ADD COLUMN IF NOT EXISTS server_received_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS pending_review BOOLEAN NOT NULL DEFAULT FALSE;

-- 6. Results table: elimination fields & constraint update
ALTER TABLE public.results
  ADD COLUMN IF NOT EXISTS selected_language TEXT,
  ADD COLUMN IF NOT EXISTS eliminated_round INTEGER,
  ADD COLUMN IF NOT EXISTS elimination_reason TEXT;

ALTER TABLE public.results
  DROP CONSTRAINT IF EXISTS results_completion_status_check;

ALTER TABLE public.results
  ADD CONSTRAINT results_completion_status_check
  CHECK (completion_status IN ('completed', 'time_expired', 'eliminated', 'disqualified', 'in_progress'));

-- 7. Audited Admin Reset Log (Section 10A)
CREATE TABLE IF NOT EXISTS public.admin_reset_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  previous_attempt_id UUID,
  previous_status TEXT NOT NULL,
  previous_score INTEGER NOT NULL DEFAULT 0,
  previous_rounds_completed INTEGER NOT NULL DEFAULT 0,
  previous_eliminated_round INTEGER,
  previous_elimination_reason TEXT,
  previous_selected_language TEXT,
  reset_reason TEXT NOT NULL,
  admin_user_id UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
  admin_email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_reset_audit_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_only_reset_audit" ON public.admin_reset_audit_log;
CREATE POLICY "admin_only_reset_audit" ON public.admin_reset_audit_log
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users au
      WHERE au.auth_user_id = auth.uid() AND au.is_active = TRUE
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users au
      WHERE au.auth_user_id = auth.uid() AND au.is_active = TRUE
    )
  );

-- 8. Public leaderboard view: strictly exclude eliminated / disqualified participants
CREATE OR REPLACE VIEW public.public_leaderboard AS
SELECT
  r.attempt_id,
  p.participant_code,
  COALESCE(pa.selected_language, 'python') AS selected_language,
  r.total_score,
  r.rounds_completed,
  r.completion_time_seconds,
  r.incorrect_attempts,
  r.hints_used,
  r.completion_status,
  r.completed_at
FROM public.results r
JOIN public.participants p ON p.id = r.participant_id
JOIN public.participant_attempts pa ON pa.id = r.attempt_id
WHERE r.completion_status IN ('completed', 'time_expired')
  AND pa.attempt_status NOT IN ('eliminated', 'disqualified')
ORDER BY
  r.total_score DESC,
  r.rounds_completed DESC,
  r.completion_time_seconds ASC NULLS LAST,
  r.incorrect_attempts ASC,
  r.hints_used ASC;
