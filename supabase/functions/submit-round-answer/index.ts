import { corsHeaders, errorResponse, jsonResponse } from '../_shared/cors.ts';
import { validateRound2DualAnswer } from '../_shared/round2Validator.ts';
import { calculateAttemptScore } from '../_shared/scoring.ts';
import { getAdminClient, verifyParticipantSession } from '../_shared/supabaseAdmin.ts';

function normalizeAnswer(val: string): string {
  return val.trim().toLowerCase().replace(/\s+/g, ' ');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return errorResponse('Method not allowed', 405);

  try {
    const supabase = getAdminClient();
    const participant = await verifyParticipantSession(supabase, req);
    if (!participant) return errorResponse('Unauthorized participant session.', 401);

    const serverReceivedAt = new Date();
    const body = await req.json();
    const roundNumber = Number(body.round_number);
    const submissionId = String(body.submission_id ?? crypto.randomUUID()).trim();

    if (roundNumber !== 1 && roundNumber !== 2) {
      return errorResponse('This endpoint only validates Round 1 and Round 2.', 400);
    }

    const rawAnswer = String(body.answer ?? '').trim();
    const rawOperator = String(body.operator ?? '').trim();
    const rawRemainder = String(body.remainder ?? '').trim();

    if (roundNumber === 1 && !rawAnswer) {
      return errorResponse('Please enter a numeric answer before submitting.', 400);
    }
    if (roundNumber === 2 && (!rawOperator || !rawRemainder)) {
      return errorResponse('Please enter both the operator and the required remainder.', 400);
    }

    const { data: settings } = await supabase
      .from('event_settings')
      .select('*')
      .eq('event_id', participant.event_id)
      .single();
    if (!settings) return errorResponse('Event settings missing.', 500);
    if (settings.competition_status !== 'live') {
      return errorResponse('Competition is not live right now.', 403);
    }

    const { data: attempt } = await supabase
      .from('participant_attempts')
      .select('*')
      .eq('participant_id', participant.id)
      .order('attempt_number', { ascending: false })
      .limit(1)
      .single();

    if (!attempt) return errorResponse('Attempt not found.', 404);
    if (attempt.status === 'eliminated') {
      return jsonResponse({
        correct: false,
        eliminated: true,
        eliminated_round: attempt.eliminated_round ?? roundNumber,
        attempt_status: 'eliminated',
        message: `Hunt over — you were eliminated in Round ${attempt.eliminated_round ?? roundNumber}.`,
      });
    }
    if (attempt.status === 'time_expired') {
      return errorResponse('Time has expired.', 403, { expired: true });
    }
    if (attempt.status !== 'in_progress') {
      return errorResponse('No active competition attempt.', 400);
    }

    // Check deadline BEFORE grading (late submissions receive TIME_EXPIRED, not ELIMINATED)
    if (attempt.deadline_at && serverReceivedAt.getTime() >= new Date(attempt.deadline_at).getTime()) {
      const timeTaken = Math.max(
        0,
        Math.round((new Date(attempt.deadline_at).getTime() - new Date(attempt.started_at!).getTime()) / 1000),
      );
      await supabase
        .from('participant_attempts')
        .update({
          status: 'time_expired',
          finished_at: attempt.deadline_at,
          time_taken_seconds: timeTaken,
          elapsed_time_at_finish: timeTaken,
        })
        .eq('id', attempt.id);
      return errorResponse('Time has expired.', 403, { expired: true, status: 'time_expired' });
    }

    const { data: rp } = await supabase
      .from('round_progress')
      .select('*')
      .eq('attempt_id', attempt.id)
      .eq('round_number', roundNumber)
      .single();

    if (!rp || rp.status === 'locked') {
      return errorResponse('This round is currently locked.', 403);
    }
    if (rp.status === 'completed' || rp.submission_status === 'passed') {
      const { data: clue } = await supabase
        .from('participant_clues')
        .select('*')
        .eq('attempt_id', attempt.id)
        .eq('round_number', roundNumber)
        .maybeSingle();
      return jsonResponse({ correct: true, already_completed: true, clue });
    }
    if (rp.submission_status === 'failed') {
      return jsonResponse({
        correct: false,
        eliminated: true,
        eliminated_round: roundNumber,
        attempt_status: 'eliminated',
      });
    }
    if (rp.submission_status === 'reserved' && rp.submission_id !== submissionId) {
      return errorResponse('A submission for this round is already in progress.', 409);
    }

    // Atomic reservation to block parallel submissions across tabs/devices
    const snapshot =
      roundNumber === 1 ? { answer: rawAnswer } : { operator: rawOperator, remainder: rawRemainder };
    const { data: reservedRows, error: resErr } = await supabase
      .from('round_progress')
      .update({
        submission_id: submissionId,
        submission_status: 'reserved',
        server_received_at: serverReceivedAt.toISOString(),
        submitted_snapshot: snapshot,
        submitted_operator: roundNumber === 2 ? rawOperator : null,
        submitted_remainder: roundNumber === 2 ? rawRemainder : null,
      })
      .eq('id', rp.id)
      .in('submission_status', ['idle', 'pending_review', 'reserved'])
      .select();

    if (resErr || !reservedRows?.length) {
      return errorResponse('Unable to reserve round submission atomically.', 409);
    }

    const { data: question } = await supabase
      .from('questions')
      .select('*')
      .eq('id', rp.question_id)
      .single();
    const { data: answerRow } = await supabase
      .from('question_answers')
      .select('*')
      .eq('question_id', rp.question_id)
      .single();

    if (!question || !answerRow) {
      await supabase
        .from('round_progress')
        .update({ submission_status: 'pending_review' })
        .eq('id', rp.id);
      return errorResponse('Question configuration temporarily unavailable. Marked for organizer review.', 503, {
        pending_review: true,
      });
    }

    let isCorrect = false;
    if (roundNumber === 1) {
      const accepted = new Set<string>([
        normalizeAnswer(answerRow.correct_answer),
        ...((answerRow.accepted_alternatives as string[]) ?? []).map(normalizeAnswer),
      ]);
      isCorrect = accepted.has(normalizeAnswer(rawAnswer));
    } else {
      const opList = (answerRow.operator_answers as string[] | undefined)?.length
        ? (answerRow.operator_answers as string[])
        : [answerRow.correct_answer, ...((answerRow.accepted_alternatives as string[]) ?? [])];
      const remList = (answerRow.remainder_answers as string[] | undefined) ?? [];
      isCorrect = validateRound2DualAnswer({
        submittedOperator: rawOperator,
        submittedRemainder: rawRemainder,
        expectedOperators: opList,
        expectedRemainders: remList,
      }).valid;
    }

    const elapsedSeconds = attempt.started_at
      ? Math.max(0, Math.round((serverReceivedAt.getTime() - new Date(attempt.started_at).getTime()) / 1000))
      : 0;

    if (!isCorrect) {
      // Section 10A: Immediate Elimination on first confirmed wrong answer; freeze earned score!
      const reasonCode = roundNumber === 1 ? 'WRONG_ROUND1_ANSWER' : 'WRONG_ROUND2_ANSWER';
      const frozenScore = attempt.total_score;

      await supabase
        .from('round_progress')
        .update({
          submission_status: 'failed',
          incorrect_attempts: rp.incorrect_attempts + 1,
          submitted_answer: roundNumber === 1 ? rawAnswer : `${rawOperator} | ${rawRemainder}`,
        })
        .eq('id', rp.id);

      await supabase
        .from('participant_attempts')
        .update({
          status: 'eliminated',
          eliminated_at: serverReceivedAt.toISOString(),
          eliminated_round: roundNumber,
          elimination_reason: reasonCode,
          finished_at: serverReceivedAt.toISOString(),
          time_taken_seconds: elapsedSeconds,
          elapsed_time_at_finish: elapsedSeconds,
          incorrect_attempts_count: attempt.incorrect_attempts_count + 1,
          total_score: frozenScore,
        })
        .eq('id', attempt.id);

      await supabase.from('results').upsert(
        {
          event_id: participant.event_id,
          attempt_id: attempt.id,
          participant_id: participant.id,
          participant_code: participant.participant_code,
          selected_language: attempt.selected_language ?? participant.preferred_language ?? 'python',
          total_score: frozenScore,
          completed_rounds: attempt.completed_rounds,
          time_taken_seconds: elapsedSeconds,
          incorrect_attempts: attempt.incorrect_attempts_count + 1,
          hints_used: attempt.hints_used_count,
          completion_status: 'eliminated',
          eliminated_round: roundNumber,
          elimination_reason: reasonCode,
          finalized_at: serverReceivedAt.toISOString(),
        },
        { onConflict: 'attempt_id' },
      );

      return jsonResponse({
        correct: false,
        eliminated: true,
        eliminated_round: roundNumber,
        attempt_status: 'eliminated',
        reason_code: reasonCode,
        elapsed_time_seconds: elapsedSeconds,
        total_score: frozenScore,
        message: `Your answer in Round ${roundNumber} was incorrect. Your hunt has ended.`,
      });
    }

    // Correct answer! Honor pass even if clock ticked past deadline during validation
    const basePoints =
      question.points_override ?? (roundNumber === 1 ? settings.round1_points : settings.round2_points);

    await supabase
      .from('round_progress')
      .update({
        status: 'completed',
        submission_status: 'passed',
        submitted_answer: roundNumber === 1 ? rawAnswer : `${rawOperator} | ${rawRemainder}`,
        points_awarded: basePoints,
        completed_at: serverReceivedAt.toISOString(),
      })
      .eq('id', rp.id);

    await supabase
      .from('round_progress')
      .update({
        status: 'unlocked',
        unlocked_at: serverReceivedAt.toISOString(),
      })
      .eq('attempt_id', attempt.id)
      .eq('round_number', roundNumber + 1)
      .eq('status', 'locked');

    const { data: clue } = await supabase
      .from('participant_clues')
      .upsert(
        {
          attempt_id: attempt.id,
          round_number: roundNumber,
          clue_title: answerRow.clue_title,
          clue_text: answerRow.clue_text,
          unlocked_at: serverReceivedAt.toISOString(),
        },
        { onConflict: 'attempt_id,round_number' },
      )
      .select()
      .single();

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
        current_round: Math.min(3, roundNumber + 1),
        completed_rounds: completedNums.length,
        total_score: newScore,
      })
      .eq('id', attempt.id);

    return jsonResponse({
      correct: true,
      eliminated: false,
      clue,
      total_score: newScore,
      next_round: roundNumber + 1,
    });
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : 'Unexpected server error', 500);
  }
});
