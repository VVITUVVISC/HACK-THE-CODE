-- ============================================================================
-- HACK THE CODE — Additive Migration 0004
-- Easy Question Bank Metadata + Round 3 Completion Persistence + Guided Fallback Spec
-- + Entrance Full Name Requirement
-- SAFE & NON-DESTRUCTIVE: Preserves all existing data, users, attempts & scores.
-- ============================================================================

-- 1. Expand questions.answer_type constraint to support multiple_choice cleanly
ALTER TABLE public.questions
  DROP CONSTRAINT IF EXISTS questions_answer_type_check;

ALTER TABLE public.questions
  ADD CONSTRAINT questions_answer_type_check
  CHECK (answer_type IN ('number', 'text', 'multiple_choice', 'dual', 'code'));

-- 2. Private guided validation spec on question_answers for fallback C/Java execution
ALTER TABLE public.question_answers
  ADD COLUMN IF NOT EXISTS guided_spec JSONB NOT NULL DEFAULT '{}'::jsonb;

-- 3. Ensure participant_attempts.status allows 'eliminated' regardless of default PG constraint naming
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.participant_attempts'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%status%'
      AND pg_get_constraintdef(oid) ILIKE '%in_progress%'
  LOOP
    EXECUTE format('ALTER TABLE public.participant_attempts DROP CONSTRAINT IF EXISTS %I', r.conname);
  END LOOP;
END $$;

ALTER TABLE public.participant_attempts
  ADD CONSTRAINT participant_attempts_status_check
  CHECK (status IN ('not_started', 'in_progress', 'completed', 'time_expired', 'eliminated', 'disqualified'));

-- 4. Store assigned question set code/name & completion details directly for resilient UI & Admin reporting
ALTER TABLE public.participant_attempts
  ADD COLUMN IF NOT EXISTS question_set_code TEXT,
  ADD COLUMN IF NOT EXISTS question_set_name TEXT;

ALTER TABLE public.results
  ADD COLUMN IF NOT EXISTS treasure_word TEXT,
  ADD COLUMN IF NOT EXISTS question_set_code TEXT;

DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.results'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%completion_status%'
  LOOP
    EXECUTE format('ALTER TABLE public.results DROP CONSTRAINT IF EXISTS %I', r.conname);
  END LOOP;
END $$;

ALTER TABLE public.results
  ADD CONSTRAINT results_completion_status_check
  CHECK (completion_status IN ('completed', 'time_expired', 'eliminated', 'disqualified', 'in_progress'));

-- 5. Backfill question_set_code/name onto historical attempts without modifying scores or status
UPDATE public.participant_attempts pa
SET
  question_set_code = qs.code,
  question_set_name = qs.name
FROM public.question_sets qs
WHERE pa.question_set_id = qs.id
  AND (pa.question_set_code IS NULL OR pa.question_set_name IS NULL);

-- 6. Mark legacy medium/hard or older SET_* packs inactive for NEW attempts (historical attempts remain intact)
UPDATE public.question_sets
SET is_active = FALSE
WHERE difficulty IN ('medium', 'hard')
   OR code IN ('SET_A','SET_B','SET_C','SET_D','SET_E','SET_F','SET_G','SET_H','SET_I','SET_J');

-- 7. Enforce mandatory Name field & Beginner Easy random assignment in event_settings
UPDATE public.event_settings
SET
  require_name = TRUE,
  question_assignment_mode = 'random_by_difficulty',
  selected_difficulty = 'easy',
  single_attempt_elimination = TRUE,
  enabled_languages = '["c","java","python"]'::jsonb;

-- 8. Refresh public_leaderboard view cleanly (keep non-eliminated finishers only)
CREATE OR REPLACE VIEW public.public_leaderboard AS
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
  COALESCE(r.selected_language, pa.selected_language, 'python') AS selected_language,
  r.total_score,
  r.completed_rounds,
  r.time_taken_seconds,
  r.completion_status AS status,
  r.finalized_at
FROM public.results r
JOIN public.participant_attempts pa ON pa.id = r.attempt_id
WHERE r.completion_status IN ('completed', 'time_expired')
  AND pa.status NOT IN ('eliminated', 'disqualified');
