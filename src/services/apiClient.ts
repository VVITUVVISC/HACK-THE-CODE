import { isLocalBackendMode, supabase } from '../lib/supabaseClient';
import type {
  Announcement,
  AttemptStateResponse,
  CodeExecutionResult,
  CompetitionLanguage,
  EventInfo,
  EventSettings,
  LeaderboardEntry,
  ParticipantProfile,
} from '../types';

export class ApiError extends Error {
  statusCode: number;
  payload: Record<string, unknown>;
  constructor(message: string, statusCode: number, payload: Record<string, unknown> = {}) {
    super(message);
    this.statusCode = statusCode;
    this.payload = payload;
  }
}

const PARTICIPANT_TOKEN_KEY = 'htc_participant_session_token';
const LOCAL_ADMIN_TOKEN_KEY = 'htc_local_admin_token';

export function getParticipantToken(): string | null {
  return sessionStorage.getItem(PARTICIPANT_TOKEN_KEY) || localStorage.getItem(PARTICIPANT_TOKEN_KEY);
}

export function setParticipantToken(token: string) {
  sessionStorage.setItem(PARTICIPANT_TOKEN_KEY, token);
  localStorage.setItem(PARTICIPANT_TOKEN_KEY, token);
}

export function clearParticipantToken() {
  sessionStorage.removeItem(PARTICIPANT_TOKEN_KEY);
  localStorage.removeItem(PARTICIPANT_TOKEN_KEY);
}

export function getLocalAdminToken(): string | null {
  return sessionStorage.getItem(LOCAL_ADMIN_TOKEN_KEY);
}

export function setLocalAdminToken(token: string | null) {
  if (token) sessionStorage.setItem(LOCAL_ADMIN_TOKEN_KEY, token);
  else sessionStorage.removeItem(LOCAL_ADMIN_TOKEN_KEY);
}

async function callEndpoint<T>(
  fnName: string,
  options: {
    method?: 'GET' | 'POST';
    body?: unknown;
    participantAuth?: boolean;
    adminAuth?: boolean;
  } = {},
): Promise<T> {
  const { method = 'POST', body, participantAuth = false, adminAuth = false } = options;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };

  if (participantAuth) {
    const pToken = getParticipantToken();
    if (pToken) headers['x-participant-token'] = pToken;
  }

  if (isLocalBackendMode) {
    if (adminAuth) {
      const aToken = getLocalAdminToken();
      if (aToken) headers['Authorization'] = `Bearer ${aToken}`;
    }
    const res = await fetch(`/__local_api/${fnName}`, {
      method,
      headers,
      body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
    });
    const data = await res.json();
    if (!res.ok) {
      throw new ApiError(String(data.error || data.message || `Request failed (${res.status})`), res.status, data);
    }
    return data as T;
  }

  if (!supabase) throw new Error('Supabase client is not configured.');

  if (adminAuth) {
    const { data: sessionData } = await supabase.auth.getSession();
    if (sessionData.session?.access_token) {
      headers['Authorization'] = `Bearer ${sessionData.session.access_token}`;
    }
  }

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
  headers['apikey'] = supabaseAnonKey;
  if (!headers['Authorization']) {
    headers['Authorization'] = `Bearer ${supabaseAnonKey}`;
  }

  const res = await fetch(`${supabaseUrl}/functions/v1/${fnName}`, {
    method,
    headers,
    body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new ApiError(
      String(data.error || data.message || `Edge function ${fnName} failed (${res.status})`),
      res.status,
      data,
    );
  }
  return data as T;
}

export const apiClient = {
  async fetchPublicEvent(): Promise<{
    event: EventInfo;
    settings: EventSettings;
    announcement: Announcement | null;
    local_mode: boolean;
  }> {
    if (isLocalBackendMode) {
      return callEndpoint('public/event', { method: 'GET' });
    }
    if (!supabase) throw new Error('Supabase not configured');
    const { data: event, error: evErr } = await supabase
      .from('events')
      .select('*')
      .eq('is_active', true)
      .limit(1)
      .single();
    if (evErr || !event) throw new Error(evErr?.message ?? 'Event not found');

    const { data: settings, error: setErr } = await supabase
      .from('event_settings')
      .select('*')
      .eq('event_id', event.id)
      .single();
    if (setErr || !settings) throw new Error(setErr?.message ?? 'Settings not found');

    const { data: announcement } = await supabase
      .from('announcements')
      .select('*')
      .eq('event_id', event.id)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    return {
      event: event as EventInfo,
      settings: settings as EventSettings,
      announcement: (announcement as Announcement | null) ?? null,
      local_mode: false,
    };
  },

  async fetchLeaderboard(): Promise<{
    visible: boolean;
    frozen: boolean;
    results_published: boolean;
    limit: number | null;
    entries: LeaderboardEntry[];
  }> {
    if (isLocalBackendMode) {
      return callEndpoint('public/leaderboard', { method: 'GET' });
    }
    if (!supabase) throw new Error('Supabase not configured');
    const { data: settings } = await supabase.from('event_settings').select('*').limit(1).single();
    if (!settings?.leaderboard_visible) {
      return {
        visible: false,
        frozen: Boolean(settings?.leaderboard_frozen),
        results_published: Boolean(settings?.results_published),
        limit: settings?.leaderboard_limit ?? null,
        entries: [],
      };
    }
    let q = supabase.from('public_leaderboard').select('*').order('rank', { ascending: true });
    if (settings.leaderboard_limit) q = q.limit(settings.leaderboard_limit);
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return {
      visible: true,
      frozen: Boolean(settings.leaderboard_frozen),
      results_published: Boolean(settings.results_published),
      limit: settings.leaderboard_limit ?? null,
      entries: (data ?? []) as LeaderboardEntry[],
    };
  },

  registerParticipant(payload: {
    email: string;
    roll_number: string;
    year_of_study: string;
    full_name?: string;
    department?: string;
    college_name?: string;
    resume?: boolean;
  }) {
    return callEndpoint<{
      resumed: boolean;
      session_token: string;
      participant: ParticipantProfile;
    }>('register-participant', { method: 'POST', body: payload });
  },

  selectLanguage(language: CompetitionLanguage) {
    return callEndpoint<{ selected_language: CompetitionLanguage; language_locked: boolean }>('select-language', {
      method: 'POST',
      body: { language },
      participantAuth: true,
    });
  },

  executeCode(language: 'c' | 'java', code: string) {
    return callEndpoint<CodeExecutionResult>('execute-code', {
      method: 'POST',
      body: { language, code },
      participantAuth: true,
    });
  },

  startAttempt(instructionsAccepted: boolean, language?: CompetitionLanguage) {
    return callEndpoint<{
      attempt_id: string;
      selected_language?: CompetitionLanguage;
      language_locked?: boolean;
      started_at?: string;
      deadline_at?: string;
      already_started?: boolean;
    }>('start-attempt', {
      method: 'POST',
      body: { instructions_accepted: instructionsAccepted, language },
      participantAuth: true,
    });
  },

  getAttemptState() {
    return callEndpoint<AttemptStateResponse>('get-attempt-state', {
      method: 'GET',
      participantAuth: true,
    });
  },

  submitRoundAnswer(
    roundNumber: 1 | 2,
    payload: { answer?: string; operator?: string; remainder?: string; submission_id: string },
  ) {
    return callEndpoint<{
      correct: boolean;
      eliminated?: boolean;
      eliminated_round?: number;
      attempt_status?: string;
      already_completed?: boolean;
      reason_code?: string;
      elapsed_time_seconds?: number;
      message?: string;
      clue?: { round_number: 1 | 2; clue_title: string; clue_text: string; unlocked_at: string };
      explanation?: string;
      next_round?: number;
      total_score: number;
    }>('submit-round-answer', {
      method: 'POST',
      body: { round_number: roundNumber, ...payload },
      participantAuth: true,
    });
  },

  useHint(roundNumber: 1 | 2 | 3) {
    return callEndpoint<{
      hint_text: string;
      penalty_applied: number;
      already_used: boolean;
      total_score: number;
    }>('use-hint', {
      method: 'POST',
      body: { round_number: roundNumber },
      participantAuth: true,
    });
  },

  submitFinalCode(code: string, treasureWord: string, submissionId: string) {
    return callEndpoint<{
      passed: boolean;
      eliminated?: boolean;
      eliminated_round?: number;
      attempt_status?: string;
      pending_review?: boolean;
      already_completed?: boolean;
      reason_code?: string;
      elapsed_time_seconds?: number;
      stdout?: string;
      message?: string;
      error?: string;
      test_results?: Array<{ caseIndex: number; passed: boolean; actual: string; expected: string; error?: string }>;
      total_score?: number;
      time_taken_seconds?: number;
      treasure_word?: string | null;
      question_set_code?: string | null;
      mode?: 'sandbox' | 'guided_validation';
    }>('submit-final-code', {
      method: 'POST',
      body: { code, treasure_word: treasureWord, submission_id: submissionId },
      participantAuth: true,
    });
  },

  expireAttempt() {
    return callEndpoint<{ status: string; total_score?: number }>('expire-attempt', {
      method: 'POST',
      body: {},
      participantAuth: true,
    });
  },

  // Admin auth & actions
  async adminLogin(email: string, password: string) {
    if (isLocalBackendMode) {
      const res = await callEndpoint<{ access_token: string; admin: { id: string; email: string; full_name: string; role: 'owner' | 'admin' } }>(
        'admin/login',
        { method: 'POST', body: { email, password } },
      );
      setLocalAdminToken(res.access_token);
      return res.admin;
    }
    if (!supabase) throw new Error('Supabase client not configured.');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.session) throw new Error(error?.message ?? 'Invalid login credentials.');
    // Verify active admin record via admin-actions
    const dash = await callEndpoint<{ admin: { id: string; email: string; full_name: string; role: 'owner' | 'admin' } }>(
      'admin-actions',
      { method: 'POST', body: { action: 'get_dashboard' }, adminAuth: true },
    );
    return dash.admin;
  },

  async adminForgotPassword(email: string) {
    if (isLocalBackendMode) {
      return callEndpoint<{ message: string }>('admin/forgot-password', { method: 'POST', body: { email } });
    }
    if (!supabase) throw new Error('Supabase client not configured.');
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/admin/login`,
    });
    if (error) throw new Error(error.message);
    return { message: 'Password reset instructions sent to your email if the account exists.' };
  },

  async adminLogout() {
    setLocalAdminToken(null);
    if (supabase) await supabase.auth.signOut();
  },

  adminAction<T = Record<string, unknown>>(action: string, payload: Record<string, unknown> = {}): Promise<T> {
    return callEndpoint<T>('admin-actions', {
      method: 'POST',
      body: { action, ...payload },
      adminAuth: true,
    });
  },
};
