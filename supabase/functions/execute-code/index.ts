import { runInConfiguredSandbox, type GuidedContext, type GuidedValidationSpec } from '../_shared/cJavaSandbox.ts';
import { corsHeaders, errorResponse, jsonResponse } from '../_shared/cors.ts';
import { getAdminClient, verifyParticipantSession } from '../_shared/supabaseAdmin.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return errorResponse('Method not allowed', 405);

  try {
    const supabase = getAdminClient();
    const participant = await verifyParticipantSession(supabase, req);
    if (!participant) return errorResponse('Unauthorized participant session.', 401);

    const body = await req.json();
    const language = String(body.language ?? '').trim().toLowerCase();
    const code = String(body.code ?? '');

    if (language !== 'c' && language !== 'java') {
      return errorResponse('Remote execution endpoint supports C and Java. Python runs in-browser.', 400);
    }
    if (!code.trim()) return errorResponse('Code cannot be empty.', 400);

    const { data: attempt } = await supabase
      .from('participant_attempts')
      .select('*')
      .eq('participant_id', participant.id)
      .order('attempt_number', { ascending: false })
      .limit(1)
      .single();

    if (!attempt || attempt.status !== 'in_progress') {
      return errorResponse('Code execution is locked because your hunt attempt is not active.', 403);
    }
    if (attempt.deadline_at && Date.now() >= new Date(attempt.deadline_at).getTime()) {
      return errorResponse('Time has expired.', 403, { expired: true });
    }
    if (attempt.selected_language && attempt.selected_language !== language) {
      return errorResponse(`This attempt is locked to ${attempt.selected_language.toUpperCase()}.`, 403);
    }

    const { data: rp3 } = await supabase
      .from('round_progress')
      .select('status, question_id')
      .eq('attempt_id', attempt.id)
      .eq('round_number', 3)
      .single();

    if (!rp3 || rp3.status === 'locked') {
      return errorResponse('Round 3 is still locked.', 403);
    }

    const [{ data: q3 }, { data: ans3 }] = await Promise.all([
      supabase.from('questions').select('initial_code, language_variants').eq('id', rp3.question_id).single(),
      supabase
        .from('question_answers')
        .select('target_line_number, guided_spec, hidden_test_cases')
        .eq('question_id', rp3.question_id)
        .single(),
    ]);

    let guidedContext: GuidedContext | undefined;
    if (q3 && ans3?.guided_spec && (ans3.guided_spec as GuidedValidationSpec)?.kind) {
      const variants = (q3.language_variants ?? {}) as Record<string, { initial_code?: string }>;
      const initialCode = variants[language]?.initial_code ?? q3.initial_code ?? '';
      const hidden = (ans3.hidden_test_cases as Array<{ inputs: Record<string, unknown> }>) ?? [];
      guidedContext = {
        initialCode,
        targetLineNumber: Number(ans3.target_line_number ?? 1),
        guidedSpec: ans3.guided_spec as GuidedValidationSpec,
        defaultInputs: hidden[0]?.inputs ?? {},
      };
    }

    const result = await runInConfiguredSandbox({
      language,
      code,
      pistonUrl: Deno.env.get('PISTON_URL') ?? undefined,
      judge0Url: Deno.env.get('JUDGE0_URL') ?? undefined,
      judge0ApiKey: Deno.env.get('JUDGE0_API_KEY') ?? undefined,
      guidedContext,
    });

    return jsonResponse(result);
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : 'Unexpected server error', 500);
  }
});
