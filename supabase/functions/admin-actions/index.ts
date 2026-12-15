import { corsHeaders, errorResponse, jsonResponse } from '../_shared/cors.ts';
import { validateFinalSubmission, type HiddenTestCase } from '../_shared/codeValidator.ts';
import { getAdminClient, verifyAdminUser } from '../_shared/supabaseAdmin.ts';

async function logAdminAction(
  supabase: ReturnType<typeof getAdminClient>,
  adminId: string,
  action: string,
  targetType?: string,
  targetId?: string,
  details: Record<string, unknown> = {},
) {
  await supabase.from('admin_activity_logs').insert({
    admin_user_id: adminId,
    action,
    target_type: targetType ?? null,
    target_id: targetId ?? null,
    details,
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return errorResponse('Method not allowed', 405);

  try {
    const supabase = getAdminClient();
    const admin = await verifyAdminUser(supabase, req);
    if (!admin) return errorResponse('Forbidden: Active administrator session required.', 403);

    const body = await req.json();
    const action = String(body.action ?? '');

    const { data: event } = await supabase
      .from('events')
      .select('*')
      .eq('is_active', true)
      .limit(1)
      .single();
    if (!event) return errorResponse('Active event not found.', 404);

    if (action === 'get_dashboard') {
      const [
        { data: settings },
        { data: participants },
        { data: attempts },
        { data: results },
        { data: logs },
        { data: announcements },
        { data: resetLogs },
        { data: pendingProgress },
        { data: questionSets },
      ] = await Promise.all([
        supabase.from('event_settings').select('*').eq('event_id', event.id).single(),
        supabase.from('participants').select('*').eq('event_id', event.id).order('registered_at', { ascending: false }),
        supabase.from('participant_attempts').select('*').eq('event_id', event.id),
        supabase.from('results').select('*').eq('event_id', event.id),
        supabase.from('admin_activity_logs').select('*').order('created_at', { ascending: false }).limit(25),
        supabase.from('announcements').select('*').eq('event_id', event.id).order('created_at', { ascending: false }).limit(10),
        supabase.from('admin_reset_audit_log').select('*').order('created_at', { ascending: false }).limit(25),
        supabase.from('round_progress').select('attempt_id, round_number, submission_status').eq('submission_status', 'pending_review'),
        supabase.from('question_sets').select('id, code, name, programming_language, difficulty, is_active'),
      ]);

      return jsonResponse({
        admin: { id: admin.id, email: admin.email, full_name: admin.full_name, role: admin.role },
        event,
        settings,
        participants: participants ?? [],
        attempts: attempts ?? [],
        results: results ?? [],
        logs: logs ?? [],
        announcements: announcements ?? [],
        reset_audit_logs: resetLogs ?? [],
        pending_reviews: pendingProgress ?? [],
        question_sets: questionSets ?? [],
      });
    }

    if (action === 'get_participant_details') {
      const participantId = String(body.participant_id ?? '');
      const { data: participant } = await supabase.from('participants').select('*').eq('id', participantId).single();
      const { data: attempts } = await supabase
        .from('participant_attempts')
        .select('*')
        .eq('participant_id', participantId)
        .order('attempt_number', { ascending: false });

      const attemptIds = (attempts ?? []).map((a) => a.id);
      const [{ data: roundProgress }, { data: clues }, { data: hints }, { data: submissions }, { data: resetHistory }] =
        attemptIds.length
          ? await Promise.all([
              supabase.from('round_progress').select('*').in('attempt_id', attemptIds).order('round_number'),
              supabase.from('participant_clues').select('*').in('attempt_id', attemptIds),
              supabase.from('hint_usage').select('*').in('attempt_id', attemptIds),
              supabase.from('code_submissions').select('*').in('attempt_id', attemptIds).order('submitted_at', { ascending: false }),
              supabase.from('admin_reset_audit_log').select('*').eq('participant_id', participantId).order('created_at', { ascending: false }),
            ])
          : [{ data: [] }, { data: [] }, { data: [] }, { data: [] }, { data: [] }];

      return jsonResponse({
        participant,
        attempts: attempts ?? [],
        round_progress: roundProgress ?? [],
        clues: clues ?? [],
        hints: hints ?? [],
        code_submissions: submissions ?? [],
        reset_audit_logs: resetHistory ?? [],
      });
    }

    if (action === 'reset_participant_attempt') {
      const participantId = String(body.participant_id ?? '');
      const resetReason = String(body.reason ?? '').trim();
      const confirmed = Boolean(body.confirm_reset);

      if (!confirmed) {
        return errorResponse('Explicit confirmation is required to authorize a fresh attempt.', 400);
      }
      if (!resetReason) {
        return errorResponse('A recorded organizer reason is required to grant a fresh attempt.', 400);
      }

      const { data: prevAttempt } = await supabase
        .from('participant_attempts')
        .select('*')
        .eq('participant_id', participantId)
        .order('attempt_number', { ascending: false })
        .limit(1)
        .maybeSingle();

      // Section 10A: Preserve original result, admin identity, and timestamp in immutable audit log
      if (prevAttempt) {
        await supabase.from('admin_reset_audit_log').insert({
          participant_id: participantId,
          previous_attempt_id: prevAttempt.id,
          previous_status: prevAttempt.status,
          previous_score: prevAttempt.total_score ?? 0,
          previous_rounds_completed: prevAttempt.completed_rounds ?? 0,
          previous_eliminated_round: prevAttempt.eliminated_round ?? null,
          previous_elimination_reason: prevAttempt.elimination_reason ?? null,
          previous_selected_language: prevAttempt.selected_language ?? null,
          reset_reason: resetReason,
          admin_user_id: admin.id,
          admin_email: admin.email,
        });
      }

      await supabase.from('participant_attempts').delete().eq('participant_id', participantId);
      await supabase.from('results').delete().eq('participant_id', participantId);
      await supabase
        .from('participants')
        .update({
          is_disqualified: false,
          disqualification_reason: null,
          preferred_language: body.reset_language ? null : undefined,
        })
        .eq('id', participantId);

      await logAdminAction(supabase, admin.id, 'reset_participant_attempt', 'participant', participantId, {
        reason: resetReason,
        previous_status: prevAttempt?.status ?? 'none',
        previous_score: prevAttempt?.total_score ?? 0,
        previous_eliminated_round: prevAttempt?.eliminated_round ?? null,
      });
      return jsonResponse({ success: true });
    }

    if (action === 'disqualify_participant') {
      const participantId = String(body.participant_id ?? '');
      const reason = String(body.reason ?? 'Disqualified by organizer');
      await supabase
        .from('participants')
        .update({ is_disqualified: true, disqualification_reason: reason })
        .eq('id', participantId);
      await supabase
        .from('participant_attempts')
        .update({ status: 'disqualified', finished_at: new Date().toISOString() })
        .eq('participant_id', participantId);
      await supabase
        .from('results')
        .update({ completion_status: 'disqualified' })
        .eq('participant_id', participantId);
      await logAdminAction(supabase, admin.id, 'disqualify_participant', 'participant', participantId, { reason });
      return jsonResponse({ success: true });
    }

    if (action === 'update_event_and_settings') {
      if (body.event_patch) {
        await supabase.from('events').update(body.event_patch).eq('id', event.id);
      }
      if (body.settings_patch) {
        await supabase.from('event_settings').update(body.settings_patch).eq('event_id', event.id);
      }
      await logAdminAction(supabase, admin.id, 'update_event_settings', 'event', event.id, body);
      return jsonResponse({ success: true });
    }

    if (action === 'control_competition') {
      const command = String(body.command ?? '');
      const patch: Record<string, unknown> = {};
      if (command === 'open_registration') patch.registration_open = true;
      else if (command === 'close_registration') patch.registration_open = false;
      else if (command === 'start_competition') patch.competition_status = 'live';
      else if (command === 'pause_competition') patch.competition_status = 'paused';
      else if (command === 'resume_competition') patch.competition_status = 'live';
      else if (command === 'end_competition') patch.competition_status = 'ended';
      else if (command === 'publish_results') patch.results_published = true;
      else if (command === 'unpublish_results') patch.results_published = false;
      else if (command === 'reset_competition') {
        await supabase.from('results').delete().eq('event_id', event.id);
        await supabase.from('participant_attempts').delete().eq('event_id', event.id);
        patch.competition_status = 'waiting';
        patch.results_published = false;
      } else {
        return errorResponse('Unknown competition command.', 400);
      }

      if (Object.keys(patch).length > 0) {
        await supabase.from('event_settings').update(patch).eq('event_id', event.id);
      }
      await logAdminAction(supabase, admin.id, `control:${command}`, 'event', event.id);
      return jsonResponse({ success: true });
    }

    if (action === 'post_announcement') {
      const message = String(body.message ?? '').trim();
      const severity = String(body.severity ?? 'info');
      if (!message) return errorResponse('Announcement message required.', 400);
      await supabase.from('announcements').update({ is_active: false }).eq('event_id', event.id);
      await supabase.from('announcements').insert({
        event_id: event.id,
        message,
        severity,
        is_active: true,
        created_by: admin.id,
      });
      await logAdminAction(supabase, admin.id, 'post_announcement', 'announcement', event.id, { message, severity });
      return jsonResponse({ success: true });
    }

    if (action === 'list_question_sets') {
      const { data: sets } = await supabase.from('question_sets').select('*').order('code');
      const { data: questions } = await supabase.from('questions').select('*').order('round_number');
      const { data: answers } = await supabase.from('question_answers').select('*');
      return jsonResponse({
        question_sets: sets ?? [],
        questions: questions ?? [],
        question_answers: answers ?? [],
      });
    }

    if (action === 'save_question_set') {
      const setPayload = body.question_set;
      const rounds = body.rounds as Array<{ question: Record<string, unknown>; answer: Record<string, unknown> }>;

      const r3 = rounds.find((r) => Number(r.question.round_number) === 3);
      if (r3) {
        const expected = String(r3.answer.expected_output ?? '');
        const corrected = String(r3.answer.corrected_code ?? '');
        const hidden = (r3.answer.hidden_test_cases as HiddenTestCase[]) ?? [];
        const check = validateFinalSubmission(corrected, expected, expected, hidden);
        if (!check.passed) {
          return errorResponse(`Round 3 Python verification failed: ${check.error ?? 'Output mismatch'}`, 400);
        }
      }

      const { data: savedSet, error: setErr } = await supabase
        .from('question_sets')
        .upsert(setPayload, { onConflict: 'code' })
        .select()
        .single();
      if (setErr || !savedSet) return errorResponse(setErr?.message ?? 'Failed to save question set', 500);

      for (const r of rounds) {
        const qData = { ...r.question, question_set_id: savedSet.id };
        const { data: savedQ, error: qErr } = await supabase
          .from('questions')
          .upsert(qData, { onConflict: 'question_set_id,round_number' })
          .select()
          .single();
        if (qErr || !savedQ) return errorResponse(qErr?.message ?? 'Failed to save question', 500);

        const aData = { ...r.answer, question_id: savedQ.id };
        const { error: aErr } = await supabase
          .from('question_answers')
          .upsert(aData, { onConflict: 'question_id' });
        if (aErr) return errorResponse(aErr.message, 500);
      }

      await logAdminAction(supabase, admin.id, 'save_question_set', 'question_set', savedSet.id, { code: savedSet.code });
      return jsonResponse({ success: true, question_set: savedSet });
    }

    if (action === 'toggle_question_set') {
      const id = String(body.id ?? '');
      const isActive = Boolean(body.is_active);
      await supabase.from('question_sets').update({ is_active: isActive }).eq('id', id);
      await logAdminAction(supabase, admin.id, 'toggle_question_set', 'question_set', id, { is_active: isActive });
      return jsonResponse({ success: true });
    }

    if (action === 'list_admins') {
      const { data: admins } = await supabase.from('admin_users').select('*').order('created_at');
      return jsonResponse({ admins: admins ?? [] });
    }

    if (action === 'manage_admin') {
      if (admin.role !== 'owner') {
        return errorResponse('Only the owner administrator can add or remove administrators.', 403);
      }
      const op = String(body.operation ?? '');
      if (op === 'create') {
        const email = String(body.email ?? '').trim().toLowerCase();
        const password = String(body.password ?? '');
        const fullName = String(body.full_name ?? 'VVIT Organizer');
        if (!email || password.length < 8) {
          return errorResponse('Valid email and password (min 8 chars) required.', 400);
        }
        const { data: createdUser, error: cuErr } = await supabase.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
        });
        if (cuErr || !createdUser.user) return errorResponse(cuErr?.message ?? 'Failed to create auth user', 400);
        await supabase.from('admin_users').insert({
          auth_user_id: createdUser.user.id,
          email,
          full_name: fullName,
          role: 'admin',
          created_by: admin.id,
        });
        await logAdminAction(supabase, admin.id, 'create_admin', 'admin_user', createdUser.user.id, { email });
        return jsonResponse({ success: true });
      }
      if (op === 'remove') {
        const targetAdminId = String(body.admin_id ?? '');
        if (targetAdminId === admin.id) return errorResponse('Cannot remove your own owner account.', 400);
        await supabase.from('admin_users').update({ is_active: false }).eq('id', targetAdminId);
        await logAdminAction(supabase, admin.id, 'deactivate_admin', 'admin_user', targetAdminId);
        return jsonResponse({ success: true });
      }
    }

    return errorResponse(`Unsupported admin action: ${action}`, 400);
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : 'Unexpected server error', 500);
  }
});
