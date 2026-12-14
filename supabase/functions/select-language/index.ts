import { corsHeaders, errorResponse, jsonResponse } from '../_shared/cors.ts';
import { getAdminClient, verifyParticipantSession } from '../_shared/supabaseAdmin.ts';

const VALID_LANGUAGES = new Set(['c', 'java', 'python']);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return errorResponse('Method not allowed', 405);

  try {
    const supabase = getAdminClient();
    const participant = await verifyParticipantSession(supabase, req);
    if (!participant) return errorResponse('Unauthorized participant session.', 401);
    if (participant.is_disqualified) return errorResponse('Participant disqualified.', 403);

    const body = await req.json();
    const language = String(body.language ?? '').trim().toLowerCase();
    if (!VALID_LANGUAGES.has(language)) {
      return errorResponse('Please choose C, Java, or Python.', 400);
    }

    const { data: settings } = await supabase
      .from('event_settings')
      .select('enabled_languages')
      .eq('event_id', participant.event_id)
      .single();

    const enabled = Array.isArray(settings?.enabled_languages)
      ? (settings.enabled_languages as string[])
      : ['c', 'java', 'python'];
    if (!enabled.includes(language)) {
      return errorResponse(`${language.toUpperCase()} is currently disabled by organizers.`, 403);
    }

    // Reject if an attempt already started / locked / eliminated
    const { data: latest } = await supabase
      .from('participant_attempts')
      .select('id, status, language_locked, selected_language')
      .eq('participant_id', participant.id)
      .order('attempt_number', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (latest && (latest.language_locked || latest.status !== 'not_started')) {
      return errorResponse(
        'Your programming language is permanently locked for this attempt. Ask an organizer to reset your attempt if needed.',
        403,
      );
    }

    const { error: pErr } = await supabase
      .from('participants')
      .update({ preferred_language: language })
      .eq('id', participant.id);

    if (pErr) return errorResponse(pErr.message, 500);

    if (latest && latest.status === 'not_started') {
      await supabase
        .from('participant_attempts')
        .update({
          selected_language: language,
          language_selected_at: new Date().toISOString(),
        })
        .eq('id', latest.id);
    }

    return jsonResponse({
      selected_language: language,
      language_locked: false,
    });
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : 'Unexpected server error', 500);
  }
});
