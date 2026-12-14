import { corsHeaders, errorResponse, jsonResponse } from '../_shared/cors.ts';
import { getAdminClient, verifyParticipantSession } from '../_shared/supabaseAdmin.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return errorResponse('Method not allowed', 405);

  try {
    const supabase = getAdminClient();
    const participant = await verifyParticipantSession(supabase, req);
    if (!participant) return errorResponse('Unauthorized participant session.', 401);

    const { data: attempt } = await supabase
      .from('participant_attempts')
      .select('*')
      .eq('participant_id', participant.id)
      .order('attempt_number', { ascending: false })
      .limit(1)
      .single();

    if (!attempt) return errorResponse('No attempt found.', 404);
    if (attempt.status !== 'in_progress') {
      return jsonResponse({ status: attempt.status, already_finalized: true });
    }

    const now = new Date();
    const deadlineMs = attempt.deadline_at ? new Date(attempt.deadline_at).getTime() : now.getTime();
    if (now.getTime() < deadlineMs) {
      return errorResponse('Attempt deadline has not been reached yet.', 400);
    }

    const timeTaken = attempt.started_at
      ? Math.max(0, Math.round((deadlineMs - new Date(attempt.started_at).getTime()) / 1000))
      : 0;

    await supabase
      .from('participant_attempts')
      .update({
        status: 'time_expired',
        finished_at: attempt.deadline_at ?? now.toISOString(),
        time_taken_seconds: timeTaken,
      })
      .eq('id', attempt.id);

    await supabase.from('results').upsert({
      event_id: participant.event_id,
      attempt_id: attempt.id,
      participant_id: participant.id,
      participant_code: participant.participant_code,
      total_score: attempt.total_score,
      completed_rounds: attempt.completed_rounds,
      time_taken_seconds: timeTaken,
      incorrect_attempts: attempt.incorrect_attempts_count,
      hints_used: attempt.hints_used_count,
      completion_status: 'time_expired',
      finalized_at: attempt.deadline_at ?? now.toISOString(),
    }, { onConflict: 'attempt_id' });

    return jsonResponse({ status: 'time_expired', total_score: attempt.total_score });
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : 'Unexpected server error', 500);
  }
});
