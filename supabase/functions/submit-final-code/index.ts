import { checkRepair } from '../_shared/guidedRepair.ts';
import { validateFinalSubmission, type HiddenTestCase } from '../_shared/codeValidator.ts';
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

    const serverReceivedAt = new Date();
    const body = await req.json();
    const submittedCode = String(body.code ?? '');
    const submittedWord = String(body.treasure_word ?? '').trim();
    const submissionId = String(body.submission_id ?? crypto.randomUUID()).trim();

    if (new TextEncoder().encode(submittedCode).length > 32768) return errorResponse('Source exceeds 32 KiB.', 400);
    if (!submittedCode.trim()) return errorResponse('Submitted code cannot be empty.', 400);
    if (!submittedWord) return errorResponse('Please enter the secret treasure word.', 400);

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
    if (attempt.status === 'completed') {
      return jsonResponse({ passed: true, already_completed: true });
    }
    if (attempt.status === 'eliminated') {
      return jsonResponse({
        passed: false,
        eliminated: true,
        eliminated_round: attempt.eliminated_round ?? 3,
        attempt_status: 'eliminated',
        message: `Hunt over — you were eliminated in Round ${attempt.eliminated_round ?? 3}.`,
      });
    }
    if (attempt.status === 'time_expired') {
      return errorResponse('Time has expired.', 403, { expired: true, status: 'time_expired' });
    }
    if (attempt.status !== 'in_progress') {
      return errorResponse('Attempt is no longer active.', 403);
    }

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

    // Verify Round 1 and Round 2 are both completed before grading Round 3
    const { data: allRoundsCheck } = await supabase
      .from('round_progress')
      .select('*')
      .eq('attempt_id', attempt.id);
    const r1Done = (allRoundsCheck ?? []).some((r) => r.round_number === 1 && r.status === 'completed');
    const r2Done = (allRoundsCheck ?? []).some((r) => r.round_number === 2 && r.status === 'completed');
    const rp = (allRoundsCheck ?? []).find((r) => r.round_number === 3);

    if (!r1Done || !r2Done || !rp || rp.status === 'locked') {
      return errorResponse('Round 3 is locked. Complete Round 1 and Round 2 first.', 403);
    }
    if (rp.submission_status === 'failed') {
      return jsonResponse({
        passed: false,
        eliminated: true,
        eliminated_round: 3,
        attempt_status: 'eliminated',
      });
    }
    const recovering =
      rp.submission_status === 'reserved' &&
      Boolean(rp.server_received_at) &&
      Date.now() - Date.parse(String(rp.server_received_at)) > 120000 &&
      Boolean(rp.submitted_snapshot);
    if (rp.submission_status === 'reserved' && !recovering && rp.submission_id !== submissionId) {
      return errorResponse('Your final submission is already being graded.', 409);
    }

    const snapshotToGrade =
      (recovering || rp.submission_status === 'pending_review') && rp.submitted_snapshot
        ? (rp.submitted_snapshot as { code: string; treasure_word: string })
        : { code: submittedCode, treasure_word: submittedWord };

    const activeSubmissionId =
      (recovering || rp.submission_status === 'pending_review') && rp.submission_id ? rp.submission_id : submissionId;

    const reserve = supabase
      .from('round_progress')
      .update({
        submission_id: activeSubmissionId,
        submission_status: 'reserved',
        server_received_at: serverReceivedAt.toISOString(),
        submitted_snapshot: snapshotToGrade,
      })
      .eq('id', rp.id)
      .eq('submission_status', rp.submission_status);
    if (recovering && rp.server_received_at) {
      reserve.eq('server_received_at', rp.server_received_at);
    }
    const { data: reservedRows, error: reserveErr } = await reserve.select();

    if (reserveErr || !reservedRows?.length) {
      return errorResponse('Unable to reserve submission atomically.', 409);
    }

    const { data: question } = await supabase.from('questions').select('*').eq('id', rp.question_id).single();
    const { data: answerRow } = await supabase
      .from('question_answers')
      .select('*')
      .eq('question_id', rp.question_id)
      .single();

    if (!question || !answerRow) {
      await supabase.from('round_progress').update({ submission_status: 'pending_review' }).eq('id', rp.id);
      return errorResponse('Round 3 metadata temporarily unavailable. Saved for organizer review.', 503, {
        pending_review: true,
      });
    }

    const hiddenCases = (answerRow.hidden_test_cases as HiddenTestCase[]) ?? [];
    const expectedOutput = String(answerRow.expected_output ?? answerRow.correct_answer ?? '');
    const lang = (attempt.selected_language ?? participant.preferred_language ?? 'python') as 'c' | 'java' | 'python';

    let passed = false;
    let stdout = '';
    let errorMsg: string | undefined;
    let reasonCode = 'WRONG_ROUND3_SUBMISSION';
    let testResults: Array<{ caseIndex: number; passed: boolean; actual: string; expected: string; error?: string }> = [];
    let serviceUnavailable = false;

    if (
      !expectedOutput.trim() ||
      !Array.isArray(hiddenCases) ||
      !hiddenCases.length ||
      hiddenCases.some((tc) => !tc?.inputs || typeof tc.expected_output !== 'string' || !tc.expected_output.trim())
    ) {
      serviceUnavailable = true;
      errorMsg = 'Test data unavailable. Contact an organizer.';
    } else if (lang === 'python') {
      const pyVal = validateFinalSubmission(snapshotToGrade.code, snapshotToGrade.treasure_word, expectedOutput, hiddenCases);
      passed = pyVal.passed;
      stdout = pyVal.stdout;
      errorMsg = pyVal.error;
      testResults = pyVal.testResults;
      if (!passed) reasonCode = 'WRONG_PYTHON_SOLUTION';
    } else {
      const sandboxRes = checkRepair({
        language: lang,
        question,
        submittedCode: snapshotToGrade.code,
        submittedWord: snapshotToGrade.treasure_word,
        expectedOutput,
        hiddenTestCases: hiddenCases,
      });

      if (sandboxRes.status === 'service_unavailable') {
        serviceUnavailable = true;
        errorMsg = sandboxRes.error;
      } else {
        passed = sandboxRes.status === 'passed';
        stdout = sandboxRes.stdout;
        errorMsg = sandboxRes.error;
        reasonCode = sandboxRes.reasonCode ?? 'WRONG_ROUND3_SUBMISSION';
        testResults = sandboxRes.testResults;
      }
    }

    if (serviceUnavailable) {
      await supabase.from('round_progress').update({ submission_status: 'pending_review' }).eq('id', rp.id);
      await supabase.from('code_submissions').insert({
        attempt_id: attempt.id,
        question_id: question.id,
        submission_id: activeSubmissionId,
        submission_status: 'pending_review',
        language: lang,
        server_received_at: serverReceivedAt.toISOString(),
        pending_review: true,
        submitted_code: snapshotToGrade.code,
        submitted_word: snapshotToGrade.treasure_word,
        stdout,
        passed_hidden_tests: false,
        test_results: testResults,
        error_message: errorMsg ?? 'Execution service unavailable',
      });

      return jsonResponse(
        {
          passed: false,
          eliminated: false,
          pending_review: true,
          submission_id: activeSubmissionId,
          message:
            errorMsg ??
            'The execution sandbox is currently unavailable. Your snapshot was preserved without elimination and flagged for recovery / review.',
        },
        503,
      );
    }

    await supabase.from('code_submissions').insert({
      attempt_id: attempt.id,
      question_id: question.id,
      submission_id: activeSubmissionId,
      submission_status: passed ? 'passed' : 'failed',
      language: lang,
      server_received_at: serverReceivedAt.toISOString(),
      pending_review: false,
      submitted_code: snapshotToGrade.code,
      submitted_word: snapshotToGrade.treasure_word,
      stdout,
      passed_hidden_tests: passed,
      test_results: testResults,
      error_message: errorMsg ?? null,
    });

    const elapsedSeconds = attempt.started_at
      ? Math.max(0, Math.round((serverReceivedAt.getTime() - new Date(attempt.started_at).getTime()) / 1000))
      : 0;

    if (!passed) {
      const frozenScore = attempt.total_score;
      await supabase
        .from('round_progress')
        .update({
          submission_status: 'failed',
          incorrect_attempts: rp.incorrect_attempts + 1,
          submitted_answer: snapshotToGrade.treasure_word,
        })
        .eq('id', rp.id);

      await supabase
        .from('participant_attempts')
        .update({
          status: 'eliminated',
          eliminated_at: serverReceivedAt.toISOString(),
          eliminated_round: 3,
          elimination_reason: reasonCode,
          finished_at: serverReceivedAt.toISOString(),
          time_taken_seconds: elapsedSeconds,
          elapsed_time_at_finish: elapsedSeconds,
          incorrect_attempts_count: attempt.incorrect_attempts_count + 1,
          total_score: frozenScore,
        })
        .eq('id', attempt.id);

      const failResultPayload = {
        event_id: participant.event_id,
        attempt_id: attempt.id,
        participant_id: participant.id,
        participant_code: participant.participant_code,
        selected_language: lang,
        total_score: frozenScore,
        completed_rounds: attempt.completed_rounds,
        time_taken_seconds: elapsedSeconds,
        incorrect_attempts: attempt.incorrect_attempts_count + 1,
        hints_used: attempt.hints_used_count,
        completion_status: 'eliminated',
        eliminated_round: 3,
        elimination_reason: reasonCode,
        finalized_at: serverReceivedAt.toISOString(),
      };
      const { error: failResErr } = await supabase.from('results').upsert(
        {
          ...failResultPayload,
          question_set_code: attempt.question_set_code ?? null,
          treasure_word: snapshotToGrade.treasure_word.toUpperCase(),
        },
        { onConflict: 'attempt_id' },
      );
      if (failResErr) {
        await supabase.from('results').upsert(failResultPayload, { onConflict: 'attempt_id' });
      }

      return jsonResponse({
        passed: false,
        eliminated: true,
        eliminated_round: 3,
        attempt_status: 'eliminated',
        reason_code: reasonCode,
        elapsed_time_seconds: elapsedSeconds,
        stdout,
        total_score: frozenScore,
        error: errorMsg,
        message: 'Your answer in Round 3 was incorrect. Your hunt has ended.',
      });
    }

    const round3Points = question.points_override ?? settings.round3_points;
    await supabase
      .from('round_progress')
      .update({
        status: 'completed',
        submission_status: 'passed',
        submitted_answer: snapshotToGrade.treasure_word.toUpperCase(),
        points_awarded: round3Points,
        completed_at: serverReceivedAt.toISOString(),
      })
      .eq('id', rp.id);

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

    const finalScore = calculateAttemptScore({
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
        status: 'completed',
        completed_rounds: completedNums.length,
        total_score: finalScore,
        finished_at: serverReceivedAt.toISOString(),
        time_taken_seconds: elapsedSeconds,
        elapsed_time_at_finish: elapsedSeconds,
      })
      .eq('id', attempt.id);

    const passResultPayload = {
      event_id: participant.event_id,
      attempt_id: attempt.id,
      participant_id: participant.id,
      participant_code: participant.participant_code,
      selected_language: lang,
      total_score: finalScore,
      completed_rounds: completedNums.length,
      time_taken_seconds: elapsedSeconds,
      incorrect_attempts: attempt.incorrect_attempts_count,
      hints_used: allHints?.length ?? 0,
      completion_status: 'completed',
      finalized_at: serverReceivedAt.toISOString(),
    };
    const { error: passResErr } = await supabase.from('results').upsert(
      {
        ...passResultPayload,
        question_set_code: attempt.question_set_code ?? null,
        treasure_word: snapshotToGrade.treasure_word.toUpperCase(),
      },
      { onConflict: 'attempt_id' },
    );
    if (passResErr) {
      await supabase.from('results').upsert(passResultPayload, { onConflict: 'attempt_id' });
    }

    return jsonResponse({
      passed: true,
      eliminated: false,
      treasure_word: snapshotToGrade.treasure_word.toUpperCase(),
      question_set_code: attempt.question_set_code ?? null,
      stdout,
      test_results: testResults,
      total_score: finalScore,
      time_taken_seconds: elapsedSeconds,
    });
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : 'Unexpected server error', 500);
  }
});
