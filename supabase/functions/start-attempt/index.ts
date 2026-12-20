import { corsHeaders, errorResponse, jsonResponse } from '../_shared/cors.ts';
import { getAdminClient, verifyParticipantSession } from '../_shared/supabaseAdmin.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return errorResponse('Method not allowed', 405);

  try {
    const supabase = getAdminClient();
    const participant = await verifyParticipantSession(supabase, req);
    if (!participant) return errorResponse('Unauthorized participant session.', 401);
    if (participant.is_disqualified) return errorResponse('Participant disqualified.', 403);

    const body = await req.json();
    if (!body.instructions_accepted) {
      return errorResponse('You must acknowledge the single-attempt rule and instructions before starting.', 400);
    }

    const { data: settings, error: setErr } = await supabase
      .from('event_settings')
      .select('*')
      .eq('event_id', participant.event_id)
      .single();
    if (setErr || !settings) return errorResponse('Event settings missing.', 500);

    if (settings.competition_status !== 'live') {
      return errorResponse(
        settings.competition_status === 'waiting'
          ? 'The competition has not been opened by the organizers yet.'
          : settings.competition_status === 'paused'
            ? 'The competition is currently paused.'
            : 'The competition has ended.',
        403,
      );
    }

    const enabledLangs = Array.isArray(settings.enabled_languages)
      ? (settings.enabled_languages as string[])
      : ['c', 'java', 'python'];
    const requestedLang = String(body.language ?? participant.preferred_language ?? '').trim().toLowerCase();
    if (!['c', 'java', 'python'].includes(requestedLang) || !enabledLangs.includes(requestedLang)) {
      return errorResponse('Please select your programming language on /select-language before starting.', 400);
    }

    const { data: attempts } = await supabase
      .from('participant_attempts')
      .select('*')
      .eq('participant_id', participant.id)
      .order('attempt_number', { ascending: false });

    const latest = attempts?.[0];
    if (latest) {
      if (latest.status === 'in_progress') {
        return jsonResponse({ attempt_id: latest.id, already_started: true });
      }
      if (
        (latest.status === 'eliminated' || latest.status === 'completed' || latest.status === 'time_expired') &&
        (attempts?.length ?? 0) >= settings.max_attempts
      ) {
        return errorResponse('Your attempt has already ended. Ask an organizer to authorize a reset.', 403);
      }
      if ((attempts?.length ?? 0) >= settings.max_attempts) {
        return errorResponse('Maximum attempts reached. Ask an organizer to authorize a reset.', 403);
      }
    }

    let query = supabase.from('question_sets').select('*').eq('is_active', true);
    if (settings.question_assignment_mode === 'random_by_difficulty' && settings.selected_difficulty) {
      query = query.eq('difficulty', settings.selected_difficulty);
    }
    const { data: pool, error: qsErr } = await query;

    if (qsErr || !pool?.length) {
      return errorResponse('No active questions available.', 503);
    }

    const eligiblePool = pool.filter(
      (s) =>
        /^SET_[A-J]$/.test(String(s.code ?? '')) ||
        String(s.programming_language ?? '')
          .toLowerCase()
          .split(',')
          .map((x) => x.trim())
          .includes(requestedLang),
    );
    if (!eligiblePool.length) {
      return errorResponse('No active questions for this language.', 503);
    }

    let chosenSet = eligiblePool[Math.floor(Math.random() * eligiblePool.length)];
    if (settings.question_assignment_mode === 'same' && settings.selected_question_set_id) {
      const matched = eligiblePool.find((s) => s.id === settings.selected_question_set_id);
      if (matched) chosenSet = matched;
      else return errorResponse('Selected set is unavailable for this language.', 503);
    }

    const { data: questions, error: qErr } = await supabase
      .from('questions')
      .select('id, round_number')
      .eq('question_set_id', chosenSet.id)
      .order('round_number', { ascending: true });

    if (qErr || !questions || questions.length < 3) {
      return errorResponse('Selected question set is incomplete.', 500);
    }

    const now = new Date();
    const deadline = new Date(now.getTime() + settings.duration_minutes * 60_000);
    const attemptNumber = latest ? latest.attempt_number + 1 : 1;

    await supabase
      .from('participants')
      .update({ preferred_language: requestedLang })
      .eq('id', participant.id);

    const baseAttemptInsert = {
      event_id: participant.event_id,
      participant_id: participant.id,
      question_set_id: chosenSet.id,
      attempt_number: attemptNumber,
      status: 'in_progress',
      current_round: 1,
      instructions_accepted: true,
      selected_language: requestedLang,
      language_locked: true,
      language_selected_at: now.toISOString(),
      started_at: now.toISOString(),
      deadline_at: deadline.toISOString(),
    };
    let { data: newAttempt, error: attErr } = await supabase
      .from('participant_attempts')
      .insert({
        ...baseAttemptInsert,
        question_set_code: chosenSet.code,
        question_set_name: chosenSet.name,
      })
      .select()
      .single();
    if (attErr && /question_set_(code|name)/i.test(attErr.message)) {
      const retry = await supabase.from('participant_attempts').insert(baseAttemptInsert).select().single();
      newAttempt = retry.data;
      attErr = retry.error;
    }

    if (attErr || !newAttempt) {
      return errorResponse(attErr?.message ?? 'Failed to start attempt.', 500);
    }

    const progressRows = questions.map((q) => ({
      attempt_id: newAttempt.id,
      round_number: q.round_number,
      question_id: q.id,
      status: q.round_number === 1 ? 'unlocked' : 'locked',
      unlocked_at: q.round_number === 1 ? now.toISOString() : null,
      submission_status: 'idle',
    }));

    const { error: rpErr } = await supabase.from('round_progress').insert(progressRows);
    if (rpErr) return errorResponse(rpErr.message, 500);

    return jsonResponse(
      {
        attempt_id: newAttempt.id,
        question_set_code: chosenSet.code,
        selected_language: requestedLang,
        language_locked: true,
        started_at: newAttempt.started_at,
        deadline_at: newAttempt.deadline_at,
        server_now: now.toISOString(),
      },
      201,
    );
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : 'Unexpected server error', 500);
  }
});
