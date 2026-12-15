export type YearOfStudy = '1st Year' | '2nd Year' | '3rd Year' | '4th Year';
export type CompetitionLanguage = 'c' | 'java' | 'python';
export type CompetitionStatus = 'waiting' | 'live' | 'paused' | 'ended';
export type AttemptStatus =
  | 'not_started'
  | 'in_progress'
  | 'completed'
  | 'time_expired'
  | 'eliminated'
  | 'disqualified';
export type RoundStatus = 'locked' | 'unlocked' | 'completed';
export type SubmissionLifecycle =
  | 'idle'
  | 'reserved'
  | 'passed'
  | 'failed'
  | 'pending_review'
  | 'time_expired';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type QuestionAssignmentMode = 'same' | 'random' | 'random_by_difficulty';

export interface EventInfo {
  id: string;
  slug: string;
  name: string;
  organization: string;
  category: string;
  tagline: string;
  secondary_tagline: string;
  description: string;
  event_date: string;
  event_time: string;
  timezone: string;
  venue: string;
  required_equipment: string;
  programming_language: string;
  participation_mode: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface EventSettings {
  id: string;
  event_id: string;
  registration_open: boolean;
  competition_status: CompetitionStatus;
  duration_minutes: number;
  max_participants: number;
  max_attempts: number;
  hints_enabled: boolean;
  round1_points: number;
  round2_points: number;
  round3_points: number;
  hint_penalty: number;
  incorrect_penalty: number;
  question_assignment_mode: QuestionAssignmentMode;
  selected_question_set_id: string | null;
  selected_difficulty: Difficulty | null;
  leaderboard_visible: boolean;
  leaderboard_frozen: boolean;
  results_published: boolean;
  leaderboard_limit: 3 | 10 | null;
  require_name: boolean;
  require_department: boolean;
  require_college: boolean;
  enabled_languages?: CompetitionLanguage[];
  single_attempt_elimination?: boolean;
  rules_json: string[];
  faqs_json: FaqItem[];
}

export interface Announcement {
  id: string;
  message: string;
  severity: 'info' | 'warning' | 'success' | 'urgent';
  is_active: boolean;
  created_at: string;
}

export interface ParticipantProfile {
  id: string;
  participant_code: string;
  email?: string;
  roll_number: string;
  year_of_study: YearOfStudy;
  full_name?: string | null;
  department?: string | null;
  college_name?: string | null;
  is_disqualified?: boolean;
  preferred_language?: CompetitionLanguage | null;
  registered_at?: string;
}

export interface AttemptInfo {
  id: string;
  participant_id: string;
  question_set_id: string;
  question_set_code?: string | null;
  question_set_name?: string | null;
  attempt_number: number;
  status: AttemptStatus;
  current_round: 1 | 2 | 3;
  instructions_accepted: boolean;
  selected_language?: CompetitionLanguage | null;
  language_locked?: boolean;
  started_at: string | null;
  deadline_at: string | null;
  finished_at: string | null;
  eliminated_at?: string | null;
  eliminated_round?: number | null;
  elimination_reason?: string | null;
  elapsed_time_at_finish?: number | null;
  total_score: number;
  hints_used_count: number;
  incorrect_attempts_count: number;
  completed_rounds: number;
  time_taken_seconds: number | null;
}

export interface RoundProgressItem {
  round_number: 1 | 2 | 3;
  question_id: string;
  status: RoundStatus;
  incorrect_attempts: number;
  points_awarded: number;
  penalty_deducted: number;
  unlocked_at: string | null;
  completed_at: string | null;
  submission_id?: string | null;
  submission_status?: SubmissionLifecycle;
}

export interface PublicQuestion {
  id: string;
  round_number: 1 | 2 | 3;
  title: string;
  description: string;
  image_url: string | null;
  puzzle_payload: {
    type?: string;
    tiles?: string[];
    items?: string[];
    options?: Array<{ label: string; value: string; display: string }>;
    badge?: string;
    operator_label?: string;
    second_label?: string;
    operator_placeholder?: string;
    second_placeholder?: string;
  };
  answer_type: 'number' | 'text' | 'multiple_choice' | 'dual' | 'code';
  hint_enabled: boolean;
  hint_penalty_override: number | null;
  initial_code: string | null;
  language_variants?: Partial<Record<CompetitionLanguage, { initial_code: string }>>;
  programming_language: string;
}

export interface CodeExecutionResult {
  configured: boolean;
  mode?: 'sandbox' | 'guided_validation';
  status: 'ok' | 'compile_error' | 'runtime_error' | 'timeout' | 'unconfigured' | 'service_error';
  stdout: string;
  stderr: string;
  compiler_output?: string;
  message?: string;
}

export interface UnlockedClue {
  round_number: 1 | 2;
  clue_title: string;
  clue_text: string;
  unlocked_at: string;
}

export interface UsedHint {
  round_number: 1 | 2 | 3;
  hint_text: string;
  penalty_applied: number;
}

export interface AttemptStateResponse {
  participant: ParticipantProfile;
  attempt: AttemptInfo | null;
  rounds?: RoundProgressItem[];
  questions?: PublicQuestion[];
  clues?: UnlockedClue[];
  hints_used?: UsedHint[];
  treasure_word?: string | null;
  remaining_seconds?: number;
  server_now: string;
  competition_status: CompetitionStatus;
  results_published?: boolean;
  rank?: number | null;
}

export interface LeaderboardEntry {
  rank: number;
  anonymous_id: string;
  selected_language?: CompetitionLanguage;
  total_score: number;
  completed_rounds: number;
  time_taken_seconds: number;
  status: AttemptStatus;
  finalized_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: 'owner' | 'admin';
  is_active?: boolean;
  created_at?: string;
}
