import { corsHeaders, errorResponse, jsonResponse } from '../_shared/cors.ts';
import { getAdminClient, verifyParticipantSession } from '../_shared/supabaseAdmin.ts';

function sanitizePuzzlePayload(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== 'object') return {};
  const src = raw as Record<string, unknown>;
  const stripped = new Set([
    'operator_placeholder',
    'second_placeholder',
    'placeholder',
    'examples',
    'example',
    'default_value',
    'defaults',
    'correct_answer',
    'answer',
    'operator_answers',
    'remainder_answers',
    'hint_text',
    'explanation',
  ]);
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(src)) {
    if (stripped.has(k)) continue;
    clean[k] = v;
  }
  return clean;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'GET' && req.method !== 'POST') return errorResponse('Method not allowed', 405);

  try {
    const supabase = getAdminClient();
    const participant = await verifyParticipantSession(supabase, req);
    if (!participant) return errorResponse('Unauthorized participant session.', 401);

    const { data: settings } = await supabase
      .from('event_settings')
      .select('*')
      .eq('event_id', participant.event_id)
      .single();

    const { data: attempts } = await supabase
      .from('participant_attempts')
      .select('*')
      .eq('participant_id', participant.id)
      .order('attempt_number', { ascending: false })
      .limit(1);

    let attempt = attempts?.[0] ?? null;
    const now = new Date();

    // Auto-expire if deadline has passed while in_progress
    if (attempt && attempt.status === 'in_progress' && attempt.deadline_at) {
      const deadlineMs = new Date(attempt.deadline_at).getTime();
      if (now.getTime() >= deadlineMs) {
        const timeTaken = Math.max(
          0,
          Math.round((deadlineMs - new Date(attempt.started_at!).getTime()) / 1000),
        );
        const { data: expired } = await supabase
          .from('participant_attempts')
          .update({
            status: 'time_expired',
            finished_at: attempt.deadline_at,
            time_taken_seconds: timeTaken,
            elapsed_time_at_finish: timeTaken,
          })
          .eq('id', attempt.id)
          .select()
          .single();

        if (expired) attempt = expired;

        const baseExpiredResult = {
          event_id: participant.event_id,
          attempt_id: attempt.id,
          participant_id: participant.id,
          participant_code: participant.participant_code,
          selected_language: attempt.selected_language ?? participant.preferred_language ?? 'python',
          total_score: attempt.total_score,
          completed_rounds: attempt.completed_rounds,
          time_taken_seconds: attempt.time_taken_seconds ?? timeTaken,
          incorrect_attempts: attempt.incorrect_attempts_count,
          hints_used: attempt.hints_used_count,
          completion_status: 'time_expired',
          finalized_at: attempt.deadline_at,
        };
        const { error: expErr } = await supabase.from('results').upsert(
          { ...baseExpiredResult, question_set_code: attempt.question_set_code ?? null },
          { onConflict: 'attempt_id' },
        );
        if (expErr) {
          await supabase.from('results').upsert(baseExpiredResult, { onConflict: 'attempt_id' });
        }
      }
    }

    const publicParticipant = {
      id: participant.id,
      participant_code: participant.participant_code,
      roll_number: participant.roll_number,
      year_of_study: participant.year_of_study,
      full_name: participant.full_name,
      is_disqualified: participant.is_disqualified,
      preferred_language: participant.preferred_language ?? null,
    };

    if (!attempt) {
      return jsonResponse({
        participant: publicParticipant,
        attempt: null,
        competition_status: settings?.competition_status ?? 'waiting',
        server_now: now.toISOString(),
      });
    }

    const { data: roundProgress } = await supabase
      .from('round_progress')
      .select(
        'round_number, status, incorrect_attempts, points_awarded, penalty_deducted, unlocked_at, completed_at, question_id, submission_id, submission_status, submitted_answer',
      )
      .eq('attempt_id', attempt.id)
      .order('round_number', { ascending: true });

    // For eliminated / disqualified attempts, never return future questions or answers
    const accessibleQuestionIds =
      attempt.status === 'eliminated' || attempt.status === 'disqualified'
        ? []
        : (roundProgress ?? []).filter((r) => r.status !== 'locked').map((r) => r.question_id);

    const { data: rawQuestions } = accessibleQuestionIds.length
      ? await supabase
          .from('questions')
          .select(
            'id, round_number, title, description, image_url, puzzle_payload, answer_type, hint_enabled, hint_penalty_override, initial_code, language_variants, programming_language',
          )
          .in('id', accessibleQuestionIds)
      : { data: [] };

    const activeLang = attempt.selected_language ?? participant.preferred_language ?? 'python';
    const questions = (rawQuestions ?? []).map((q) => {
      const safePayload = sanitizePuzzlePayload(q.puzzle_payload);
      if (q.round_number === 3 && q.language_variants && typeof q.language_variants === 'object') {
        const variants = q.language_variants as Record<string, { initial_code?: string }>;
        const matched = variants[activeLang]?.initial_code;
        return {
          ...q,
          puzzle_payload: safePayload,
          initial_code: matched ?? q.initial_code,
          programming_language: activeLang,
          language_variants: matched ? { [activeLang]: { initial_code: matched } } : undefined,
        };
      }
      return {
        ...q,
        puzzle_payload: safePayload,
        programming_language: activeLang,
        language_variants: undefined,
      };
    });

    const { data: clues } = await supabase
      .from('participant_clues')
      .select('round_number, clue_title, clue_text, unlocked_at')
      .eq('attempt_id', attempt.id)
      .order('round_number', { ascending: true });

    const { data: hintsUsed } = await supabase
      .from('hint_usage')
      .select('round_number, penalty_applied, used_at, question_id')
      .eq('attempt_id', attempt.id);

    const usedHintQIds = new Set((hintsUsed ?? []).map((h) => h.question_id));
    const hintsWithText: Array<{ round_number: number; hint_text: string; penalty_applied: number }> = [];
    if (usedHintQIds.size > 0) {
      const { data: hintRows } = await supabase
        .from('questions')
        .select('id, round_number, hint_text')
        .in('id', Array.from(usedHintQIds));
      for (const h of hintsUsed ?? []) {
        const q = hintRows?.find((row) => row.id === h.question_id);
        if (q) {
          hintsWithText.push({
            round_number: h.round_number,
            hint_text: q.hint_text,
            penalty_applied: h.penalty_applied,
          });
        }
      }
    }

    let rank: number | null = null;
    if (settings?.results_published && (attempt.status === 'completed' || attempt.status === 'time_expired')) {
      const { data: lbRow } = await supabase
        .from('public_leaderboard')
        .select('rank')
        .eq('anonymous_id', participant.participant_code)
        .maybeSingle();
      rank = lbRow?.rank ?? null;
    }

    // Only expose treasure_word once the attempt is legitimately completed on the server
    let treasureWord: string | null = null;
    if (attempt.status === 'completed') {
      const r3Row = (roundProgress ?? []).find((r) => r.round_number === 3);
      treasureWord = r3Row?.submitted_answer ? String(r3Row.submitted_answer) : null;
    }

    // Sanitize submitted_answer before sending roundProgress down
    const safeRounds = (roundProgress ?? []).map(({ submitted_answer: _sa, ...rpRest }) => rpRest);

    const remainingSeconds =
      attempt.deadline_at && attempt.status === 'in_progress'
        ? Math.max(0, Math.floor((new Date(attempt.deadline_at).getTime() - now.getTime()) / 1000))
        : 0;

    return jsonResponse({
      participant: publicParticipant,
      attempt,
      rounds: safeRounds,
      questions,
      clues: clues ?? [],
      hints_used: hintsWithText,
      treasure_word: treasureWord,
      remaining_seconds: remainingSeconds,
      server_now: now.toISOString(),
      competition_status: settings?.competition_status ?? 'waiting',
      results_published: settings?.results_published ?? false,
      rank,
    });
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : 'Unexpected server error', 500);
  }
});
