import { corsHeaders, errorResponse, jsonResponse } from '../_shared/cors.ts';
import { calculateAttemptScore } from '../_shared/scoring.ts';
import { getAdminClient, verifyParticipantSession } from '../_shared/supabaseAdmin.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return errorResponse('Method not allowed', 405);

  try {
    const supabase = getAdminClient();
    const participant = await verifyParticipantSession(supabase, req);
    if (!participant) return errorResponse('Unauthorized participant session.', 401);

    const body = await req.json();
    const roundNumber = Number(body.round_number);
    if (![1, 2, 3].includes(roundNumber)) return errorResponse('Invalid round number.', 400);

    const { data: settings } = await supabase
      .from('event_settings')
      .select('*')
      .eq('event_id', participant.event_id)
      .single();
    if (!settings?.hints_enabled) return errorResponse('Hints are disabled for this event.', 403);

    const { data: attempt } = await supabase
      .from('participant_attempts')
      .select('*')
      .eq('participant_id', participant.id)
      .order('attempt_number', { ascending: false })
      .limit(1)
      .single();

    if (!attempt || attempt.status !== 'in_progress') {
      return errorResponse(
        attempt?.status === 'eliminated'
          ? 'Hints are disabled because your hunt attempt was eliminated.'
          : 'No active competition attempt.',
        403,
      );
    }
    if (attempt.deadline_at && Date.now() >= new Date(attempt.deadline_at).getTime()) {
      return errorResponse('Time has expired.', 403, { expired: true });
    }

    const { data: rp } = await supabase
      .from('round_progress')
      .select('*')
      .eq('attempt_id', attempt.id)
      .eq('round_number', roundNumber)
      .single();
    if (!rp || rp.status === 'locked') return errorResponse('Round is locked.', 403);

    const { data: question } = await supabase
      .from('questions')
      .select('id, hint_text, hint_enabled, hint_penalty_override')
      .eq('id', rp.question_id)
      .single();
    if (!question || !question.hint_enabled) return errorResponse('Hint disabled for this round.', 403);

    // Check if hint already used for this round (never deduct twice!)
    const { data: existingHint } = await supabase
      .from('hint_usage')
      .select('*')
      .eq('attempt_id', attempt.id)
      .eq('round_number', roundNumber)
      .maybeSingle();

    if (existingHint) {
      return jsonResponse({
        hint_text: question.hint_text,
        penalty_applied: existingHint.penalty_applied,
        already_used: true,
        total_score: attempt.total_score,
      });
    }

    const penalty = question.hint_penalty_override ?? settings.hint_penalty;
    await supabase.from('hint_usage').insert({
      attempt_id: attempt.id,
      round_number: roundNumber,
      question_id: question.id,
      penalty_applied: penalty,
    });

    const { data: allRp } = await supabase
      .from('round_progress')
      .select('round_number, status, penalty_deducted')
      .eq('attempt_id', attempt.id);
    const { data: allHints } = await supabase
      .from('hint_usage')
      .select('penalty_applied')
      .eq('attempt_id', attempt.id);

    const completedNums = (allRp ?? []).filter((r) => r.status === 'completed').map((r) => r.round_number);
    const incorrectSum = (allRp ?? []).reduce((s, r) => s + r.penalty_deducted, 0);
    const hintSum = (allHints ?? []).reduce((s, h) => s + h.penalty_applied, 0);

    const newScore = calculateAttemptScore({
      completedRoundNumbers: completedNums,
      hintsUsedCount: allHints?.length ?? 0,
      incorrectAttemptsCount: attempt.incorrect_attempts_count,
      hintPenaltiesSum: hintSum,
      incorrectPenaltiesSum: incorrectSum,
      config: settings,
    });

    await supabase
      .from('participant_attempts')
      .update({
        hints_used_count: allHints?.length ?? attempt.hints_used_count + 1,
        total_score: newScore,
      })
      .eq('id', attempt.id);

    return jsonResponse({
      hint_text: question.hint_text,
      penalty_applied: penalty,
      already_used: false,
      total_score: newScore,
    });
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : 'Unexpected server error', 500);
  }
});
