import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import { checkRepair, previewRepair } from '../supabase/functions/_shared/guidedRepair';
import { validateRound2DualAnswer } from './round2Validator';
import { validateFinalSubmission, type HiddenTestCase } from './safePythonEval';

interface LocalDb {
  schema_version?: number;
  admin_users: Array<{
    id: string;
    email: string;
    full_name: string;
    role: 'owner' | 'admin';
    password_hash: string;
    is_active: boolean;
    created_at: string;
  }>;
  admin_sessions: Record<string, string>; // tokenHash -> adminId
  event: Record<string, unknown>;
  settings: Record<string, unknown>;
  question_sets: Array<Record<string, unknown>>;
  questions: Array<Record<string, unknown>>;
  question_answers: Array<Record<string, unknown>>;
  participants: Array<Record<string, unknown>>;
  participant_attempts: Array<Record<string, unknown>>;
  round_progress: Array<Record<string, unknown>>;
  participant_clues: Array<Record<string, unknown>>;
  hint_usage: Array<Record<string, unknown>>;
  code_submissions: Array<Record<string, unknown>>;
  results: Array<Record<string, unknown>>;
  frozen_leaderboard_snapshot: Array<Record<string, unknown>> | null;
  announcements: Array<Record<string, unknown>>;
  admin_activity_logs: Array<Record<string, unknown>>;
  admin_reset_audit_log: Array<Record<string, unknown>>;
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, expected] = stored.split(':');
  if (!salt || !expected) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expected, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

function normalizeAnswer(val: string): string {
  return val.trim().toLowerCase().replace(/\s+/g, ' ');
}

function sanitizePuzzlePayload(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== 'object') return {};
  const src = raw as Record<string, unknown>;
  const stripped = new Set([
    'operator_placeholder',
    'second_placeholder',
    'placeholder',
    'examples',
    'example',
    'default_value',
    'defaults',
    'correct_answer',
    'answer',
    'operator_answers',
    'remainder_answers',
    'hint_text',
    'explanation',
  ]);
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(src)) {
    if (stripped.has(k)) continue;
    clean[k] = v;
  }
  return clean;
}

interface SeedFileData {
  event: Record<string, unknown>;
  default_rules: string[];
  default_faqs: Array<{ q: string; a: string }>;
  question_sets: Array<{
    code: string;
    name: string;
    difficulty: string;
    programming_language?: string;
    description: string;
    round1: {
      title: string;
      description: string;
      puzzle_payload: Record<string, unknown>;
      answer_type: string;
      hint_text: string;
      correct_answer: string;
      accepted_alternatives: string[];
      clue_title: string;
      clue_text: string;
      explanation: string;
    };
    round2: {
      title: string;
      description: string;
      puzzle_payload: Record<string, unknown>;
      answer_type: string;
      hint_text: string;
      correct_answer: string;
      operator_answers?: string[];
      remainder_answers?: string[];
      accepted_alternatives: string[];
      clue_title: string;
      clue_text: string;
      explanation: string;
    };
    round3: {
      title: string;
      description: string;
      initial_code?: string;
      corrected_code?: string;
      guided_spec?: unknown;
      hint_text: string;
      expected_output: string;
      target_line_number: number;
      hidden_test_cases: Array<{ inputs: Record<string, unknown>; expected_output: string }>;
      variants?: Partial<Record<'c' | 'java' | 'python', { initial_code: string; corrected_code: string }>>;
    };
  }>;
}

function buildQuestionCatalog(seed: SeedFileData, now: string) {
  const question_sets: Array<Record<string, unknown>> = [];
  const questions: Array<Record<string, unknown>> = [];
  const question_answers: Array<Record<string, unknown>> = [];
  let defaultSetId = '';

  for (const qs of seed.question_sets) {
    const setId = crypto.randomUUID();
    const lang = (qs.programming_language ?? 'python').toLowerCase();
    if (!defaultSetId && qs.difficulty === 'easy') defaultSetId = setId;
    question_sets.push({
      id: setId,
      code: qs.code,
      name: qs.name,
      difficulty: qs.difficulty,
      description: qs.description,
      programming_language: lang,
      is_active: qs.difficulty === 'easy',
      created_at: now,
    });

    const r1Id = crypto.randomUUID();
    questions.push({
      id: r1Id,
      question_set_id: setId,
      round_number: 1,
      title: qs.round1.title,
      description: qs.round1.description,
      image_url: null,
      puzzle_payload: qs.round1.puzzle_payload,
      answer_type: qs.round1.answer_type,
      hint_text: qs.round1.hint_text,
      hint_enabled: true,
      hint_penalty_override: null,
      points_override: null,
      incorrect_penalty_override: null,
      initial_code: null,
      programming_language: lang,
      is_active: qs.difficulty === 'easy',
    });
    question_answers.push({
      id: crypto.randomUUID(),
      question_id: r1Id,
      correct_answer: qs.round1.correct_answer,
      accepted_alternatives: qs.round1.accepted_alternatives,
      clue_title: qs.round1.clue_title,
      clue_text: qs.round1.clue_text,
      explanation: qs.round1.explanation,
    });

    const r2Id = crypto.randomUUID();
    questions.push({
      id: r2Id,
      question_set_id: setId,
      round_number: 2,
      title: qs.round2.title,
      description: qs.round2.description,
      image_url: null,
      puzzle_payload: qs.round2.puzzle_payload,
      answer_type: qs.round2.answer_type,
      hint_text: qs.round2.hint_text,
      hint_enabled: true,
      hint_penalty_override: null,
      points_override: null,
      incorrect_penalty_override: null,
      initial_code: null,
      programming_language: lang,
      is_active: qs.difficulty === 'easy',
    });
    question_answers.push({
      id: crypto.randomUUID(),
      question_id: r2Id,
      correct_answer: qs.round2.correct_answer,
      accepted_alternatives: qs.round2.accepted_alternatives,
      operator_answers: qs.round2.operator_answers ?? [],
      remainder_answers: qs.round2.remainder_answers ?? [],
      clue_title: qs.round2.clue_title,
      clue_text: qs.round2.clue_text,
      explanation: qs.round2.explanation,
    });

    const variants = qs.round3.variants;
    const resolvedInitialCode =
      qs.round3.initial_code ??
      variants?.[lang as 'c' | 'java' | 'python']?.initial_code ??
      variants?.python?.initial_code ??
      '';
    const resolvedCorrectedCode =
      qs.round3.corrected_code ??
      variants?.[lang as 'c' | 'java' | 'python']?.corrected_code ??
      variants?.python?.corrected_code ??
      '';
    const publicVariants = variants
      ? Object.fromEntries(Object.entries(variants).map(([k, v]) => [k, { initial_code: v?.initial_code ?? '' }]))
      : { [lang]: { initial_code: resolvedInitialCode } };

    const r3Id = crypto.randomUUID();
    questions.push({
      id: r3Id,
      question_set_id: setId,
      round_number: 3,
      title: qs.round3.title,
      description: qs.round3.description,
      image_url: null,
      puzzle_payload: { type: 'code_debug' },
      answer_type: 'code',
      hint_text: qs.round3.hint_text,
      hint_enabled: true,
      hint_penalty_override: null,
      points_override: null,
      incorrect_penalty_override: null,
      initial_code: resolvedInitialCode,
      language_variants: publicVariants,
      programming_language: lang,
      is_active: qs.difficulty === 'easy',
    });
    question_answers.push({
      id: crypto.randomUUID(),
      question_id: r3Id,
      correct_answer: qs.round3.expected_output,
      accepted_alternatives: [qs.round3.expected_output.toLowerCase(), qs.round3.expected_output.toUpperCase()],
      clue_title: 'FINAL TREASURE',
      clue_text: `Output: ${qs.round3.expected_output}`,
      explanation: `Fix Line ${qs.round3.target_line_number} to unlock ${qs.round3.expected_output}.`,
      corrected_code: resolvedCorrectedCode,
      guided_spec: qs.round3.guided_spec ?? null,
      expected_output: qs.round3.expected_output,
      hidden_test_cases: qs.round3.hidden_test_cases,
      target_line_number: qs.round3.target_line_number,
    });
  }

  return { question_sets, questions, question_answers, defaultSetId };
}

function buildInitialDb(rootDir: string): LocalDb {
  const seedRaw = fs.readFileSync(path.join(rootDir, 'supabase', 'seed_data.json'), 'utf-8');
  const seed = JSON.parse(seedRaw);
  const now = new Date().toISOString();
  const eventId = crypto.randomUUID();

  const { question_sets, questions, question_answers, defaultSetId } = buildQuestionCatalog(seed, now);

  const adminUsers: LocalDb['admin_users'] = [];
  if (process.env.DEV_ADMIN_EMAIL && process.env.DEV_ADMIN_PASSWORD) {
    adminUsers.push({
      id: crypto.randomUUID(),
      email: process.env.DEV_ADMIN_EMAIL.trim().toLowerCase(),
      full_name: 'VVIT Owner Organizer',
      role: 'owner',
      password_hash: hashPassword(process.env.DEV_ADMIN_PASSWORD),
      is_active: true,
      created_at: now,
    });
  }

  return {
    schema_version: 3,
    admin_users: adminUsers,
    admin_sessions: {},
    event: { id: eventId, ...seed.event, is_active: true, created_at: now, updated_at: now },
    settings: {
      id: crypto.randomUUID(),
      event_id: eventId,
      registration_open: true,
      competition_status: 'live',
      duration_minutes: 15,
      max_participants: 500,
      max_attempts: 1,
      hints_enabled: true,
      round1_points: 20,
      round2_points: 30,
      round3_points: 50,
      hint_penalty: 10,
      incorrect_penalty: 0,
      question_assignment_mode: 'random_by_difficulty',
      selected_question_set_id: defaultSetId,
      selected_difficulty: 'easy',
      leaderboard_visible: true,
      leaderboard_frozen: false,
      results_published: false,
      leaderboard_limit: null,
      require_name: true,
      require_department: false,
      require_college: false,
      enabled_languages: ['c', 'java', 'python'],
      single_attempt_elimination: true,
      rules_json: seed.default_rules,
      faqs_json: seed.default_faqs,
    },
    question_sets,
    questions,
    question_answers,
    participants: [],
    participant_attempts: [],
    round_progress: [],
    participant_clues: [],
    hint_usage: [],
    code_submissions: [],
    results: [],
    frozen_leaderboard_snapshot: null,
    announcements: [
      {
        id: crypto.randomUUID(),
        event_id: eventId,
        message: 'Welcome to HACK THE CODE! Choose C, Java, or Python. One wrong submission ends your hunt!',
        severity: 'info',
        is_active: true,
        created_at: now,
      },
    ],
    admin_activity_logs: [],
    admin_reset_audit_log: [],
  };
}

function loadDb(rootDir: string, dbPath: string): LocalDb {
  if (!fs.existsSync(dbPath)) {
    const fresh = buildInitialDb(rootDir);
    fs.writeFileSync(dbPath, JSON.stringify(fresh, null, 2), 'utf-8');
    return fresh;
  }
  const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8')) as LocalDb;
  if (!db.schema_version || db.schema_version < 3) {
    const seedRaw = fs.readFileSync(path.join(rootDir, 'supabase', 'seed_data.json'), 'utf-8');
    const seed = JSON.parse(seedRaw);
    const catalog = buildQuestionCatalog(seed, new Date().toISOString());
    db.schema_version = 3;
    db.question_sets = catalog.question_sets;
    db.questions = catalog.questions;
    db.question_answers = catalog.question_answers;
    db.settings.enabled_languages = db.settings.enabled_languages ?? ['c', 'java', 'python'];
    db.settings.single_attempt_elimination = true;
    db.settings.require_name = true;
    db.settings.question_assignment_mode = 'random_by_difficulty';
    db.settings.selected_difficulty = 'easy';
    db.settings.selected_question_set_id = catalog.defaultSetId;
    db.settings.rules_json = seed.default_rules;
    db.settings.faqs_json = seed.default_faqs;
    db.event = { ...db.event, ...seed.event };
    db.admin_reset_audit_log = db.admin_reset_audit_log ?? [];
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf-8');
  }
  if (!db.admin_reset_audit_log) db.admin_reset_audit_log = [];
  return db;
}

function saveDb(dbPath: string, db: LocalDb) {
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf-8');
}

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk: Buffer | string) => {
      raw += chunk.toString();
      if (raw.length > 1_000_000) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function computeScore(db: LocalDb, attemptId: string): number {
  const s = db.settings as Record<string, number>;
  const rps = db.round_progress.filter((r) => r.attempt_id === attemptId);
  const hints = db.hint_usage.filter((h) => h.attempt_id === attemptId);
  let earned = 0;
  for (const r of rps) {
    if (r.status === 'completed') {
      earned += Number(r.points_awarded ?? 0);
    }
  }
  const incPenalty = rps.reduce((acc, r) => acc + Number(r.penalty_deducted ?? 0), 0);
  const hintPenalty = hints.reduce((acc, h) => acc + Number(h.penalty_applied ?? s.hint_penalty), 0);
  return Math.max(0, earned - incPenalty - hintPenalty);
}

function computeRankedLeaderboard(db: LocalDb) {
  // Section 10A: Strictly exclude eliminated and disqualified participants from leaderboard & winning positions
  const activeResults = db.results.filter(
    (r) => r.completion_status !== 'disqualified' && r.completion_status !== 'eliminated',
  );
  const sorted = [...activeResults].sort((a, b) => {
    if (Number(b.total_score) !== Number(a.total_score)) return Number(b.total_score) - Number(a.total_score);
    if (Number(b.completed_rounds) !== Number(a.completed_rounds)) {
      return Number(b.completed_rounds) - Number(a.completed_rounds);
    }
    if (Number(a.time_taken_seconds) !== Number(b.time_taken_seconds)) {
      return Number(a.time_taken_seconds) - Number(b.time_taken_seconds);
    }
    if (Number(a.incorrect_attempts) !== Number(b.incorrect_attempts)) {
      return Number(a.incorrect_attempts) - Number(b.incorrect_attempts);
    }
    if (Number(a.hints_used) !== Number(b.hints_used)) {
      return Number(a.hints_used) - Number(b.hints_used);
    }
    return String(a.finalized_at).localeCompare(String(b.finalized_at));
  });

  return sorted.map((r, idx) => ({
    rank: idx + 1,
    anonymous_id: r.participant_code,
    selected_language: r.selected_language ?? 'python',
    total_score: r.total_score,
    completed_rounds: r.completed_rounds,
    time_taken_seconds: r.time_taken_seconds,
    status: r.completion_status,
    finalized_at: r.finalized_at,
  }));
}

export function localApiPlugin(rootDir: string): Plugin {
  const dbPath = path.join(rootDir, '.local-dev-db.json');

  return {
    name: 'hack-the-code-local-api',
    configureServer(server) {
      loadDb(rootDir, dbPath);
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url || '').split('?')[0];
        if (!url.startsWith('/__local_api/')) return next();

        const route = url.replace('/__local_api/', '');
        const db = loadDb(rootDir, dbPath);

        try {
          if (route === 'public/event' && req.method === 'GET') {
            const activeAnnouncement = db.announcements.find((a) => a.is_active) ?? null;
            return sendJson(res, 200, {
              event: db.event,
              settings: db.settings,
              announcement: activeAnnouncement,
              local_mode: true,
            });
          }

          if (route === 'public/leaderboard' && req.method === 'GET') {
            if (!db.settings.leaderboard_visible) {
              return sendJson(res, 200, {
                visible: false,
                frozen: Boolean(db.settings.leaderboard_frozen),
                results_published: Boolean(db.settings.results_published),
                entries: [],
              });
            }
            const rows =
              db.settings.leaderboard_frozen && db.frozen_leaderboard_snapshot
                ? db.frozen_leaderboard_snapshot
                : computeRankedLeaderboard(db);
            const limit = db.settings.leaderboard_limit as number | null;
            return sendJson(res, 200, {
              visible: true,
              frozen: Boolean(db.settings.leaderboard_frozen),
              results_published: Boolean(db.settings.results_published),
              limit,
              entries: limit ? rows.slice(0, limit) : rows,
            });
          }

          const body = req.method === 'POST' ? await readJsonBody(req) : {};
          const pToken = String(req.headers['x-participant-token'] ?? '').trim();
          const getParticipant = () => {
            if (!pToken) return null;
            const h = hashToken(pToken);
            return db.participants.find((p) => p.session_token_hash === h) ?? null;
          };

          if (route === 'register-participant' && req.method === 'POST') {
            const fullName = String(body.full_name ?? '').trim();
            const email = String(body.email ?? '').trim().toLowerCase();
            const roll = String(body.roll_number ?? '').trim().toUpperCase();
            const year = String(body.year_of_study ?? '').trim();
            if (!fullName || fullName.length < 2) {
              return sendJson(res, 400, { error: 'Please enter your full name.' });
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
              return sendJson(res, 400, { error: 'Please enter a valid email address.' });
            }
            if (!roll || roll.length < 3) {
              return sendJson(res, 400, { error: 'Please enter a valid roll number.' });
            }
            if (!['1st Year', '2nd Year', '3rd Year', '4th Year'].includes(year)) {
              return sendJson(res, 400, { error: 'Please select a valid year of study.' });
            }

            const existingByRoll = db.participants.find((p) => p.roll_number === roll);
            if (existingByRoll) {
              if (String(existingByRoll.email).toLowerCase() === email) {
                if (existingByRoll.is_disqualified) {
                  return sendJson(res, 403, { error: 'This participant has been disqualified by the organizers.' });
                }
                if (!existingByRoll.full_name && fullName.length >= 2) {
                  existingByRoll.full_name = fullName;
                }
                const sessionToken = crypto.randomBytes(32).toString('hex');
                existingByRoll.session_token_hash = hashToken(sessionToken);
                saveDb(dbPath, db);
                return sendJson(res, 200, {
                  resumed: true,
                  session_token: sessionToken,
                  participant: {
                    id: existingByRoll.id,
                    participant_code: existingByRoll.participant_code,
                    email: existingByRoll.email,
                    roll_number: existingByRoll.roll_number,
                    year_of_study: existingByRoll.year_of_study,
                    full_name: existingByRoll.full_name,
                    preferred_language: existingByRoll.preferred_language ?? null,
                    registered_at: existingByRoll.registered_at,
                  },
                });
              }
              return sendJson(res, 409, {
                error: `Roll number ${roll} is already registered. To resume your session, enter the exact email used during registration.`,
              });
            }

            if (db.participants.some((p) => p.email === email)) {
              return sendJson(res, 409, { error: 'This email address is already registered with a different roll number.' });
            }

            if (!db.settings.registration_open) {
              return sendJson(res, 403, { error: 'Registration is currently closed by the organizers.' });
            }

            const participantCode = `HTC-${roll.slice(-4)}-${crypto.randomInt(1000, 9999)}`;
            const sessionToken = crypto.randomBytes(32).toString('hex');
            const now = new Date().toISOString();
            const created = {
              id: crypto.randomUUID(),
              event_id: db.event.id,
              participant_code: participantCode,
              email,
              roll_number: roll,
              year_of_study: year,
              full_name: fullName,
              department: body.department ? String(body.department).trim() : null,
              college_name: body.college_name ? String(body.college_name).trim() : null,
              preferred_language: null,
              session_token_hash: hashToken(sessionToken),
              is_disqualified: false,
              disqualification_reason: null,
              registered_at: now,
            };
            db.participants.push(created);
            saveDb(dbPath, db);
            return sendJson(res, 201, {
              resumed: false,
              session_token: sessionToken,
              participant: {
                id: created.id,
                participant_code: created.participant_code,
                email: created.email,
                roll_number: created.roll_number,
                year_of_study: created.year_of_study,
                full_name: created.full_name,
                preferred_language: null,
                registered_at: created.registered_at,
              },
            });
          }

          if (route === 'select-language' && req.method === 'POST') {
            const p = getParticipant();
            if (!p) return sendJson(res, 401, { error: 'Unauthorized participant session.' });
            if (p.is_disqualified) return sendJson(res, 403, { error: 'Participant disqualified.' });

            const language = String(body.language ?? '').trim().toLowerCase();
            if (!['c', 'java', 'python'].includes(language)) {
              return sendJson(res, 400, { error: 'Please select C, Java, or Python.' });
            }
            const enabled = Array.isArray(db.settings.enabled_languages)
              ? (db.settings.enabled_languages as string[])
              : ['c', 'java', 'python'];
            if (!enabled.includes(language)) {
              return sendJson(res, 403, { error: `${language.toUpperCase()} is currently disabled by organizers.` });
            }

            const attempts = db.participant_attempts.filter((a) => a.participant_id === p.id);
            const latest = attempts[attempts.length - 1];
            if (latest && (latest.language_locked || latest.status !== 'not_started')) {
              return sendJson(res, 403, {
                error: 'Your programming language is permanently locked for this attempt.',
              });
            }

            p.preferred_language = language;
            if (latest && latest.status === 'not_started') {
              latest.selected_language = language;
              latest.language_selected_at = new Date().toISOString();
            }
            saveDb(dbPath, db);
            return sendJson(res, 200, { selected_language: language, language_locked: false });
          }

          if (route === 'execute-code' && req.method === 'POST') {
            const p = getParticipant();
            if (!p) return sendJson(res, 401, { error: 'Unauthorized participant session.' });

            const language = String(body.language ?? '').trim().toLowerCase();
            const code = String(body.code ?? '');
            if (language !== 'c' && language !== 'java') {
              return sendJson(res, 400, { error: 'Sandbox execution endpoint handles C and Java.' });
            }
            if (p.is_disqualified) return sendJson(res, 403, { error: 'Participant disqualified.' });
            if (Buffer.byteLength(code) > 32768) return sendJson(res, 400, { error: 'Source exceeds 32 KiB.' });
            if (!code.trim()) return sendJson(res, 400, { error: 'Code cannot be empty.' });

            const attempt = db.participant_attempts.filter((a) => a.participant_id === p.id).slice(-1)[0];
            if (!attempt || attempt.status !== 'in_progress') {
              return sendJson(res, 403, { error: 'Code execution is locked because your hunt attempt is not active.' });
            }
            if (attempt.deadline_at && Date.now() >= new Date(String(attempt.deadline_at)).getTime()) {
              return sendJson(res, 403, { error: 'Time has expired.', expired: true });
            }
            if ((attempt.selected_language ?? p.preferred_language) !== language) {
              return sendJson(res, 403, {
                error: `Attempt locked to ${String(attempt.selected_language ?? p.preferred_language).toUpperCase()}.`,
              });
            }
            const rp3 = db.round_progress.find((r) => r.attempt_id === attempt.id && Number(r.round_number) === 3);
            if (!rp3 || rp3.status !== 'unlocked') {
              return sendJson(res, 403, { error: 'Round 3 is still locked.' });
            }

            const q3 = db.questions.find((q) => q.id === rp3.question_id);
            const ans3 = q3 ? db.question_answers.find((a) => a.question_id === q3.id) : null;
            if (!q3 || !ans3) return sendJson(res, 503, { error: 'Puzzle unavailable.' });

            const result = previewRepair(language, code, q3, ans3);
            return sendJson(res, 200, result);
          }

          if (route === 'start-attempt' && req.method === 'POST') {
            const p = getParticipant();
            if (!p) return sendJson(res, 401, { error: 'Unauthorized participant session.' });
            if (p.is_disqualified) return sendJson(res, 403, { error: 'Participant disqualified.' });
            if (!body.instructions_accepted) {
              return sendJson(res, 400, { error: 'Please acknowledge the single-attempt rule and instructions.' });
            }
            if (db.settings.competition_status !== 'live') {
              return sendJson(res, 403, { error: `Competition is currently ${db.settings.competition_status}.` });
            }

            const enabled = Array.isArray(db.settings.enabled_languages)
              ? (db.settings.enabled_languages as string[])
              : ['c', 'java', 'python'];
            const requestedLang = String(body.language ?? p.preferred_language ?? '').trim().toLowerCase();
            if (!['c', 'java', 'python'].includes(requestedLang) || !enabled.includes(requestedLang)) {
              return sendJson(res, 400, {
                error: 'Please choose your programming language before beginning the hunt.',
              });
            }

            const attempts = db.participant_attempts.filter((a) => a.participant_id === p.id);
            const latest = attempts[attempts.length - 1];
            if (latest) {
              if (latest.status === 'in_progress') {
                return sendJson(res, 200, { attempt_id: latest.id, already_started: true });
              }
              if (attempts.length >= Number(db.settings.max_attempts ?? 1)) {
                return sendJson(res, 403, { error: 'Maximum attempts reached. Contact an organizer to reset.' });
              }
            }

            let pool = db.question_sets.filter((s) => s.is_active);
            const langPool = pool.filter(
              (s) => String(s.programming_language ?? '').toLowerCase() === requestedLang,
            );
            if (langPool.length > 0) {
              pool = langPool;
            }
            const easyPool = pool.filter((s) => s.difficulty === (db.settings.selected_difficulty ?? 'easy'));
            if (db.settings.question_assignment_mode === 'same' && db.settings.selected_question_set_id) {
              const exact = pool.filter((s) => s.id === db.settings.selected_question_set_id);
              if (exact.length) pool = exact;
              else if (easyPool.length) pool = easyPool;
            } else if (easyPool.length > 0) {
              pool = easyPool;
            }
            const chosenSet =
              db.settings.question_assignment_mode === 'same'
                ? pool[0]
                : pool[Math.floor(Math.random() * pool.length)];

            const qs = db.questions
              .filter((q) => q.question_set_id === chosenSet.id)
              .sort((a, b) => Number(a.round_number) - Number(b.round_number));

            const now = new Date();
            const deadline = new Date(now.getTime() + Number(db.settings.duration_minutes) * 60_000);
            p.preferred_language = requestedLang;

            const newAttempt = {
              id: crypto.randomUUID(),
              event_id: db.event.id,
              participant_id: p.id,
              question_set_id: chosenSet.id,
              question_set_code: chosenSet.code,
              question_set_name: chosenSet.name,
              attempt_number: attempts.length + 1,
              status: 'in_progress',
              current_round: 1,
              instructions_accepted: true,
              selected_language: requestedLang,
              language_locked: true,
              language_selected_at: now.toISOString(),
              started_at: now.toISOString(),
              deadline_at: deadline.toISOString(),
              finished_at: null,
              eliminated_at: null,
              eliminated_round: null,
              elimination_reason: null,
              elapsed_time_at_finish: null,
              total_score: 0,
              hints_used_count: 0,
              incorrect_attempts_count: 0,
              completed_rounds: 0,
              time_taken_seconds: null,
            };
            db.participant_attempts.push(newAttempt);

            for (const q of qs) {
              db.round_progress.push({
                id: crypto.randomUUID(),
                attempt_id: newAttempt.id,
                round_number: q.round_number,
                question_id: q.id,
                status: q.round_number === 1 ? 'unlocked' : 'locked',
                submission_id: null,
                submission_status: 'idle',
                server_received_at: null,
                submitted_answer: null,
                submitted_operator: null,
                submitted_remainder: null,
                submitted_snapshot: null,
                incorrect_attempts: 0,
                points_awarded: 0,
                penalty_deducted: 0,
                unlocked_at: q.round_number === 1 ? now.toISOString() : null,
                completed_at: null,
              });
            }
            saveDb(dbPath, db);
            return sendJson(res, 201, {
              attempt_id: newAttempt.id,
              selected_language: requestedLang,
              language_locked: true,
              started_at: newAttempt.started_at,
              deadline_at: newAttempt.deadline_at,
              server_now: now.toISOString(),
            });
          }

          if (route === 'get-attempt-state') {
            const p = getParticipant();
            if (!p) return sendJson(res, 401, { error: 'Unauthorized participant session.' });

            const attempts = db.participant_attempts.filter((a) => a.participant_id === p.id);
            const attempt = attempts[attempts.length - 1] ?? null;
            const now = new Date();

            if (attempt && attempt.status === 'in_progress' && attempt.deadline_at) {
              const deadlineMs = new Date(String(attempt.deadline_at)).getTime();
              if (now.getTime() >= deadlineMs) {
                const elapsed = Math.max(
                  0,
                  Math.round((deadlineMs - new Date(String(attempt.started_at)).getTime()) / 1000),
                );
                attempt.status = 'time_expired';
                attempt.finished_at = attempt.deadline_at;
                attempt.time_taken_seconds = elapsed;
                attempt.elapsed_time_at_finish = elapsed;
                if (!db.results.some((r) => r.attempt_id === attempt.id)) {
                  db.results.push({
                    id: crypto.randomUUID(),
                    event_id: db.event.id,
                    attempt_id: attempt.id,
                    participant_id: p.id,
                    participant_code: p.participant_code,
                    selected_language: attempt.selected_language ?? p.preferred_language ?? 'python',
                    total_score: attempt.total_score,
                    completed_rounds: attempt.completed_rounds,
                    time_taken_seconds: elapsed,
                    incorrect_attempts: attempt.incorrect_attempts_count,
                    hints_used: attempt.hints_used_count,
                    completion_status: 'time_expired',
                    finalized_at: attempt.deadline_at,
                  });
                }
                saveDb(dbPath, db);
              }
            }

            const publicParticipant = {
              id: p.id,
              participant_code: p.participant_code,
              roll_number: p.roll_number,
              year_of_study: p.year_of_study,
              full_name: p.full_name,
              is_disqualified: p.is_disqualified,
              preferred_language: p.preferred_language ?? null,
            };

            if (!attempt) {
              return sendJson(res, 200, {
                participant: publicParticipant,
                attempt: null,
                competition_status: db.settings.competition_status,
                server_now: now.toISOString(),
              });
            }

            const rounds = db.round_progress
              .filter((r) => r.attempt_id === attempt.id)
              .sort((a, b) => Number(a.round_number) - Number(b.round_number));

            const accessibleIds =
              attempt.status === 'eliminated' || attempt.status === 'disqualified'
                ? new Set<unknown>()
                : new Set(rounds.filter((r) => r.status !== 'locked').map((r) => r.question_id));

            const activeLang = String(attempt.selected_language ?? p.preferred_language ?? 'python');
            const questions = db.questions
              .filter((q) => accessibleIds.has(q.id))
              .map(({ hint_text: _hiddenHint, language_variants, puzzle_payload, ...rest }) => {
                const safePayload = sanitizePuzzlePayload(puzzle_payload);
                if (Number(rest.round_number) === 3 && language_variants && typeof language_variants === 'object') {
                  const v = (language_variants as Record<string, { initial_code?: string }>)[activeLang];
                  return {
                    ...rest,
                    puzzle_payload: safePayload,
                    initial_code: v?.initial_code ?? rest.initial_code,
                    programming_language: activeLang,
                  };
                }
                return { ...rest, puzzle_payload: safePayload, programming_language: activeLang };
              });

            const clues = db.participant_clues
              .filter((c) => c.attempt_id === attempt.id)
              .sort((a, b) => Number(a.round_number) - Number(b.round_number));

            const hintsUsed = db.hint_usage
              .filter((h) => h.attempt_id === attempt.id)
              .map((h) => {
                const q = db.questions.find((item) => item.id === h.question_id);
                return {
                  round_number: h.round_number,
                  hint_text: q?.hint_text ?? '',
                  penalty_applied: h.penalty_applied,
                };
              });

            const remainingSeconds =
              attempt.status === 'in_progress' && attempt.deadline_at
                ? Math.max(0, Math.floor((new Date(String(attempt.deadline_at)).getTime() - now.getTime()) / 1000))
                : 0;

            let rank: number | null = null;
            if (
              db.settings.results_published &&
              (attempt.status === 'completed' || attempt.status === 'time_expired')
            ) {
              const lb = computeRankedLeaderboard(db);
              rank = lb.find((row) => row.anonymous_id === p.participant_code)?.rank ?? null;
            }

            const attemptSet = db.question_sets.find((s) => s.id === attempt.question_set_id);
            const enrichedAttempt = {
              ...attempt,
              question_set_code: attempt.question_set_code ?? attemptSet?.code ?? null,
              question_set_name: attempt.question_set_name ?? attemptSet?.name ?? null,
            };

            const rp3ForWord = rounds.find((r) => Number(r.round_number) === 3);
            const ans3ForWord = rp3ForWord
              ? db.question_answers.find((a) => a.question_id === rp3ForWord.question_id)
              : null;
            const treasureWord =
              attempt.status === 'completed'
                ? String(rp3ForWord?.submitted_answer ?? ans3ForWord?.expected_output ?? '').toUpperCase() || null
                : null;

            const safeRounds = rounds.map(({ submitted_answer: _sa, submitted_operator: _so, submitted_remainder: _sr, submitted_snapshot: _ss, ...r }) => r);

            return sendJson(res, 200, {
              participant: publicParticipant,
              attempt: enrichedAttempt,
              rounds: safeRounds,
              questions,
              clues,
              hints_used: hintsUsed,
              treasure_word: treasureWord,
              remaining_seconds: remainingSeconds,
              server_now: now.toISOString(),
              competition_status: db.settings.competition_status,
              results_published: Boolean(db.settings.results_published),
              rank,
            });
          }

          if (route === 'submit-round-answer' && req.method === 'POST') {
            const p = getParticipant();
            if (!p) return sendJson(res, 401, { error: 'Unauthorized participant session.' });

            const serverReceivedAt = new Date();
            const roundNumber = Number(body.round_number);
            const submissionId = String(body.submission_id ?? crypto.randomUUID()).trim();
            const rawAnswer = String(body.answer ?? '').trim();
            const rawOperator = String(body.operator ?? '').trim();
            const rawRemainder = String(body.remainder ?? '').trim();

            if (![1, 2].includes(roundNumber)) return sendJson(res, 400, { error: 'Invalid round.' });
            if (roundNumber === 1 && !rawAnswer) {
              return sendJson(res, 400, { error: 'Please enter a numeric answer before submitting.' });
            }
            if (roundNumber === 2 && !rawAnswer && (!rawOperator || !rawRemainder)) {
              return sendJson(res, 400, { error: 'Please select or enter an answer before submitting.' });
            }
            if (db.settings.competition_status !== 'live') {
              return sendJson(res, 403, { error: 'Competition is not live right now.' });
            }

            const attempt = db.participant_attempts.filter((a) => a.participant_id === p.id).slice(-1)[0];
            if (!attempt) return sendJson(res, 404, { error: 'Attempt not found.' });
            if (attempt.status === 'eliminated') {
              return sendJson(res, 200, {
                correct: false,
                eliminated: true,
                eliminated_round: attempt.eliminated_round ?? roundNumber,
                attempt_status: 'eliminated',
                message: `Your answer in Round ${attempt.eliminated_round ?? roundNumber} was incorrect. Your hunt has ended.`,
              });
            }
            if (attempt.status === 'time_expired') {
              return sendJson(res, 403, { error: 'Time has expired.', expired: true, status: 'time_expired' });
            }
            if (attempt.status !== 'in_progress') {
              return sendJson(res, 400, { error: 'No active competition attempt.' });
            }

            if (attempt.deadline_at && serverReceivedAt.getTime() >= new Date(String(attempt.deadline_at)).getTime()) {
              const elapsed = Math.max(
                0,
                Math.round((new Date(String(attempt.deadline_at)).getTime() - new Date(String(attempt.started_at)).getTime()) / 1000),
              );
              attempt.status = 'time_expired';
              attempt.finished_at = attempt.deadline_at;
              attempt.time_taken_seconds = elapsed;
              attempt.elapsed_time_at_finish = elapsed;
              saveDb(dbPath, db);
              return sendJson(res, 403, { error: 'Time has expired.', expired: true, status: 'time_expired' });
            }

            const rp = db.round_progress.find(
              (r) => r.attempt_id === attempt.id && Number(r.round_number) === roundNumber,
            );
            if (!rp || rp.status === 'locked') return sendJson(res, 403, { error: 'Round is locked.' });
            if (rp.status === 'completed' || rp.submission_status === 'passed') {
              const clue = db.participant_clues.find(
                (c) => c.attempt_id === attempt.id && Number(c.round_number) === roundNumber,
              );
              return sendJson(res, 200, { correct: true, already_completed: true, clue });
            }
            if (rp.submission_status === 'failed') {
              return sendJson(res, 200, {
                correct: false,
                eliminated: true,
                eliminated_round: roundNumber,
                attempt_status: 'eliminated',
              });
            }
            if (rp.submission_status === 'reserved' && rp.submission_id !== submissionId) {
              return sendJson(res, 409, { error: 'A submission for this round is already in progress.' });
            }

            rp.submission_id = submissionId;
            rp.submission_status = 'reserved';
            rp.server_received_at = serverReceivedAt.toISOString();
            rp.submitted_snapshot =
              roundNumber === 1 ? { answer: rawAnswer } : { operator: rawOperator, remainder: rawRemainder };
            rp.submitted_operator = roundNumber === 2 ? rawOperator : null;
            rp.submitted_remainder = roundNumber === 2 ? rawRemainder : null;

            const question = db.questions.find((q) => q.id === rp.question_id);
            const answerRow = db.question_answers.find((a) => a.question_id === rp.question_id);
            if (!question || !answerRow) {
              rp.submission_status = 'pending_review';
              saveDb(dbPath, db);
              return sendJson(res, 503, { error: 'Question config unavailable.', pending_review: true });
            }

            const isDualRound2 = roundNumber === 2 && question.answer_type === 'dual';
            if (isDualRound2 && (!rawOperator || !rawRemainder)) {
              rp.submission_status = 'idle';
              rp.submission_id = null;
              return sendJson(res, 400, { error: 'Please enter both the operator and the required remainder.' });
            }
            if (roundNumber === 2 && !isDualRound2 && !rawAnswer) {
              rp.submission_status = 'idle';
              rp.submission_id = null;
              return sendJson(res, 400, { error: 'Please select or enter an answer before submitting.' });
            }

            let isCorrect = false;
            if (roundNumber === 1 || !isDualRound2) {
              const accepted = new Set([
                normalizeAnswer(String(answerRow.correct_answer)),
                ...((answerRow.accepted_alternatives as string[]) ?? []).map(normalizeAnswer),
              ]);
              isCorrect = accepted.has(normalizeAnswer(rawAnswer));
            } else {
              const opList = (answerRow.operator_answers as string[] | undefined)?.length
                ? (answerRow.operator_answers as string[])
                : [String(answerRow.correct_answer), ...((answerRow.accepted_alternatives as string[]) ?? [])];
              const remList = (answerRow.remainder_answers as string[] | undefined) ?? [];
              isCorrect = validateRound2DualAnswer({
                submittedOperator: rawOperator,
                submittedRemainder: rawRemainder,
                expectedOperators: opList,
                expectedRemainders: remList,
              }).valid;
            }

            const elapsedSeconds = attempt.started_at
              ? Math.max(0, Math.round((serverReceivedAt.getTime() - new Date(String(attempt.started_at)).getTime()) / 1000))
              : 0;

            if (!isCorrect) {
              const reasonCode = roundNumber === 1 ? 'WRONG_ROUND1_ANSWER' : 'WRONG_ROUND2_ANSWER';
              const frozenScore = Number(attempt.total_score ?? 0);

              rp.submission_status = 'failed';
              rp.incorrect_attempts = Number(rp.incorrect_attempts) + 1;
              rp.submitted_answer = isDualRound2 ? `${rawOperator} | ${rawRemainder}` : rawAnswer;

              attempt.status = 'eliminated';
              attempt.eliminated_at = serverReceivedAt.toISOString();
              attempt.eliminated_round = roundNumber;
              attempt.elimination_reason = reasonCode;
              attempt.finished_at = serverReceivedAt.toISOString();
              attempt.time_taken_seconds = elapsedSeconds;
              attempt.elapsed_time_at_finish = elapsedSeconds;
              attempt.incorrect_attempts_count = Number(attempt.incorrect_attempts_count) + 1;
              attempt.total_score = frozenScore;

              const existingRes = db.results.find((r) => r.attempt_id === attempt.id);
              const resPayload = {
                id: existingRes?.id ?? crypto.randomUUID(),
                event_id: db.event.id,
                attempt_id: attempt.id,
                participant_id: p.id,
                participant_code: p.participant_code,
                selected_language: attempt.selected_language ?? p.preferred_language ?? 'python',
                question_set_code: attempt.question_set_code ?? null,
                total_score: frozenScore,
                completed_rounds: attempt.completed_rounds,
                time_taken_seconds: elapsedSeconds,
                incorrect_attempts: attempt.incorrect_attempts_count,
                hints_used: attempt.hints_used_count,
                completion_status: 'eliminated',
                eliminated_round: roundNumber,
                elimination_reason: reasonCode,
                finalized_at: serverReceivedAt.toISOString(),
              };
              if (existingRes) Object.assign(existingRes, resPayload);
              else db.results.push(resPayload);

              saveDb(dbPath, db);
              return sendJson(res, 200, {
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

            const pts = Number(
              question.points_override ?? (roundNumber === 1 ? db.settings.round1_points : db.settings.round2_points),
            );
            rp.status = 'completed';
            rp.submission_status = 'passed';
            rp.submitted_answer = isDualRound2 ? `${rawOperator} | ${rawRemainder}` : rawAnswer;
            rp.points_awarded = pts;
            rp.completed_at = serverReceivedAt.toISOString();

            const nextRp = db.round_progress.find(
              (r) => r.attempt_id === attempt.id && Number(r.round_number) === roundNumber + 1,
            );
            if (nextRp && nextRp.status === 'locked') {
              nextRp.status = 'unlocked';
              nextRp.unlocked_at = serverReceivedAt.toISOString();
            }

            const clue = {
              id: crypto.randomUUID(),
              attempt_id: attempt.id,
              round_number: roundNumber,
              clue_title: answerRow.clue_title,
              clue_text: answerRow.clue_text,
              unlocked_at: serverReceivedAt.toISOString(),
            };
            db.participant_clues.push(clue);
            attempt.current_round = Math.max(Number(attempt.current_round), roundNumber + 1);
            attempt.completed_rounds = db.round_progress.filter(
              (r) => r.attempt_id === attempt.id && r.status === 'completed',
            ).length;
            attempt.total_score = computeScore(db, String(attempt.id));
            saveDb(dbPath, db);

            return sendJson(res, 200, {
              correct: true,
              eliminated: false,
              clue,
              next_round: roundNumber + 1,
              total_score: attempt.total_score,
            });
          }

          if (route === 'use-hint' && req.method === 'POST') {
            const p = getParticipant();
            if (!p) return sendJson(res, 401, { error: 'Unauthorized participant session.' });
            const roundNumber = Number(body.round_number);
            if (!db.settings.hints_enabled) return sendJson(res, 403, { error: 'Hints are disabled.' });

            const attempt = db.participant_attempts.filter((a) => a.participant_id === p.id).slice(-1)[0];
            if (!attempt || attempt.status !== 'in_progress') {
              return sendJson(res, 403, {
                error:
                  attempt?.status === 'eliminated'
                    ? 'Hints are disabled because your hunt was eliminated.'
                    : 'No active competition attempt.',
              });
            }
            if (attempt.deadline_at && Date.now() >= new Date(String(attempt.deadline_at)).getTime()) {
              return sendJson(res, 403, { error: 'Time has expired.', expired: true });
            }
            const rp = db.round_progress.find(
              (r) => r.attempt_id === attempt.id && Number(r.round_number) === roundNumber,
            );
            if (!rp || rp.status === 'locked') return sendJson(res, 403, { error: 'Round is locked.' });
            const q = db.questions.find((item) => item.id === rp.question_id);
            if (!q || !q.hint_enabled) return sendJson(res, 403, { error: 'Hint disabled for this round.' });

            const existing = db.hint_usage.find(
              (h) => h.attempt_id === attempt.id && Number(h.round_number) === roundNumber,
            );
            if (existing) {
              return sendJson(res, 200, {
                hint_text: q.hint_text,
                penalty_applied: existing.penalty_applied,
                already_used: true,
                total_score: attempt.total_score,
              });
            }

            const penalty = Number(q.hint_penalty_override ?? db.settings.hint_penalty);
            db.hint_usage.push({
              id: crypto.randomUUID(),
              attempt_id: attempt.id,
              round_number: roundNumber,
              question_id: q.id,
              penalty_applied: penalty,
              used_at: new Date().toISOString(),
            });
            attempt.hints_used_count = Number(attempt.hints_used_count) + 1;
            attempt.total_score = computeScore(db, String(attempt.id));
            saveDb(dbPath, db);
            return sendJson(res, 200, {
              hint_text: q.hint_text,
              penalty_applied: penalty,
              already_used: false,
              total_score: attempt.total_score,
            });
          }

          if (route === 'submit-final-code' && req.method === 'POST') {
            const p = getParticipant();
            if (!p) return sendJson(res, 401, { error: 'Unauthorized participant session.' });

            const serverReceivedAt = new Date();
            const code = String(body.code ?? '');
            const word = String(body.treasure_word ?? '').trim();
            const submissionId = String(body.submission_id ?? crypto.randomUUID()).trim();
            if (Buffer.byteLength(code) > 32768) return sendJson(res, 400, { error: 'Source exceeds 32 KiB.' });
            if (!code.trim()) return sendJson(res, 400, { error: 'Submitted code cannot be empty.' });
            if (!word) return sendJson(res, 400, { error: 'Please enter the secret treasure word.' });
            if (db.settings.competition_status !== 'live') {
              return sendJson(res, 403, { error: 'Competition is not live right now.' });
            }

            const attempt = db.participant_attempts.filter((a) => a.participant_id === p.id).slice(-1)[0];
            if (!attempt) return sendJson(res, 404, { error: 'Attempt not found.' });
            if (attempt.status === 'completed') return sendJson(res, 200, { passed: true, already_completed: true });
            if (attempt.status === 'eliminated') {
              return sendJson(res, 200, {
                passed: false,
                eliminated: true,
                eliminated_round: attempt.eliminated_round ?? 3,
                attempt_status: 'eliminated',
              });
            }
            if (attempt.status === 'time_expired') {
              return sendJson(res, 403, { error: 'Time has expired.', expired: true, status: 'time_expired' });
            }
            if (attempt.status !== 'in_progress') return sendJson(res, 403, { error: 'Attempt is no longer active.' });

            if (attempt.deadline_at && serverReceivedAt.getTime() >= new Date(String(attempt.deadline_at)).getTime()) {
              const elapsed = Math.max(
                0,
                Math.round((new Date(String(attempt.deadline_at)).getTime() - new Date(String(attempt.started_at)).getTime()) / 1000),
              );
              attempt.status = 'time_expired';
              attempt.finished_at = attempt.deadline_at;
              attempt.time_taken_seconds = elapsed;
              attempt.elapsed_time_at_finish = elapsed;
              saveDb(dbPath, db);
              return sendJson(res, 403, { error: 'Time has expired.', expired: true, status: 'time_expired' });
            }

            const r1Rp = db.round_progress.find((r) => r.attempt_id === attempt.id && Number(r.round_number) === 1);
            const r2Rp = db.round_progress.find((r) => r.attempt_id === attempt.id && Number(r.round_number) === 2);
            const rp = db.round_progress.find((r) => r.attempt_id === attempt.id && Number(r.round_number) === 3);
            if (!r1Rp || r1Rp.status !== 'completed' || !r2Rp || r2Rp.status !== 'completed' || !rp || rp.status === 'locked') {
              return sendJson(res, 403, { error: 'Round 3 is locked. Complete Round 1 and Round 2 first.' });
            }
            if (rp.submission_status === 'failed') {
              return sendJson(res, 200, {
                passed: false,
                eliminated: true,
                eliminated_round: 3,
                attempt_status: 'eliminated',
              });
            }
            if (rp.submission_status === 'reserved' && rp.submission_id !== submissionId) {
              return sendJson(res, 409, { error: 'Your submission is already being graded.' });
            }

            const snapshotToGrade =
              rp.submission_status === 'pending_review' && rp.submitted_snapshot
                ? (rp.submitted_snapshot as { code: string; treasure_word: string })
                : { code, treasure_word: word };
            const activeSubmissionId =
              rp.submission_status === 'pending_review' && rp.submission_id ? String(rp.submission_id) : submissionId;

            rp.submission_id = activeSubmissionId;
            rp.submission_status = 'reserved';
            rp.server_received_at = serverReceivedAt.toISOString();
            rp.submitted_snapshot = snapshotToGrade;

            const q = db.questions.find((item) => item.id === rp.question_id);
            const ans = db.question_answers.find((item) => item.question_id === rp.question_id);
            if (!q || !ans) {
              rp.submission_status = 'pending_review';
              saveDb(dbPath, db);
              return sendJson(res, 503, { error: 'Round 3 metadata unavailable.', pending_review: true });
            }

            const lang = String(attempt.selected_language ?? p.preferred_language ?? 'python') as
              | 'c'
              | 'java'
              | 'python';
            const expectedOutput = String(ans.expected_output ?? ans.correct_answer ?? '');
            const hidden = (ans.hidden_test_cases as HiddenTestCase[]) ?? [];

            let passed = false;
            let stdout = '';
            let errorMsg: string | undefined;
            let reasonCode = 'WRONG_ROUND3_SUBMISSION';
            let evaluationMode: 'sandbox' | 'guided_validation' | undefined;
            let testResults: Array<{
              caseIndex: number;
              passed: boolean;
              actual: string;
              expected: string;
              error?: string;
            }> = [];
            let serviceUnavailable = false;

            if (
              !expectedOutput.trim() ||
              !Array.isArray(hidden) ||
              !hidden.length ||
              hidden.some((tc) => !tc?.inputs || typeof tc.expected_output !== 'string' || !tc.expected_output.trim())
            ) {
              serviceUnavailable = true;
              errorMsg = 'Test data unavailable. Contact an organizer.';
            } else if (lang === 'python') {
              const pyVal = validateFinalSubmission(snapshotToGrade.code, snapshotToGrade.treasure_word, expectedOutput, hidden);
              passed = pyVal.passed;
              stdout = pyVal.stdout;
              errorMsg = pyVal.error;
              testResults = pyVal.testResults;
              if (!passed) reasonCode = 'WRONG_PYTHON_SOLUTION';
            } else {
              const sandboxRes = checkRepair({
                language: lang,
                question: q,
                submittedCode: snapshotToGrade.code,
                submittedWord: snapshotToGrade.treasure_word,
                expectedOutput,
                hiddenTestCases: hidden,
              });
              evaluationMode = sandboxRes.mode;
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
              rp.submission_status = 'pending_review';
              db.code_submissions.push({
                id: crypto.randomUUID(),
                attempt_id: attempt.id,
                question_id: q.id,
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
                submitted_at: serverReceivedAt.toISOString(),
              });
              saveDb(dbPath, db);
              return sendJson(res, 503, {
                passed: false,
                eliminated: false,
                pending_review: true,
                submission_id: activeSubmissionId,
                message:
                  errorMsg ??
                  'C/Java isolated sandbox execution service is not configured or unavailable. Your submission snapshot was saved without penalty or elimination.',
              });
            }

            db.code_submissions.push({
              id: crypto.randomUUID(),
              attempt_id: attempt.id,
              question_id: q.id,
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
              submitted_at: serverReceivedAt.toISOString(),
            });

            const elapsedSeconds = attempt.started_at
              ? Math.max(0, Math.round((serverReceivedAt.getTime() - new Date(String(attempt.started_at)).getTime()) / 1000))
              : 0;

            if (!passed) {
              const frozenScore = Number(attempt.total_score ?? 0);
              rp.submission_status = 'failed';
              rp.incorrect_attempts = Number(rp.incorrect_attempts) + 1;
              rp.submitted_answer = snapshotToGrade.treasure_word;

              attempt.status = 'eliminated';
              attempt.eliminated_at = serverReceivedAt.toISOString();
              attempt.eliminated_round = 3;
              attempt.elimination_reason = reasonCode;
              attempt.finished_at = serverReceivedAt.toISOString();
              attempt.time_taken_seconds = elapsedSeconds;
              attempt.elapsed_time_at_finish = elapsedSeconds;
              attempt.incorrect_attempts_count = Number(attempt.incorrect_attempts_count) + 1;
              attempt.total_score = frozenScore;

              db.results.push({
                id: crypto.randomUUID(),
                event_id: db.event.id,
                attempt_id: attempt.id,
                participant_id: p.id,
                participant_code: p.participant_code,
                selected_language: lang,
                question_set_code: attempt.question_set_code ?? null,
                total_score: frozenScore,
                completed_rounds: attempt.completed_rounds,
                time_taken_seconds: elapsedSeconds,
                incorrect_attempts: attempt.incorrect_attempts_count,
                hints_used: attempt.hints_used_count,
                completion_status: 'eliminated',
                eliminated_round: 3,
                elimination_reason: reasonCode,
                finalized_at: serverReceivedAt.toISOString(),
              });
              saveDb(dbPath, db);
              return sendJson(res, 200, {
                passed: false,
                eliminated: true,
                eliminated_round: 3,
                attempt_status: 'eliminated',
                reason_code: reasonCode,
                elapsed_time_seconds: elapsedSeconds,
                stdout,
                total_score: frozenScore,
                message: 'Your answer in Round 3 was incorrect. Your hunt has ended.',
              });
            }

            rp.status = 'completed';
            rp.submission_status = 'passed';
            rp.submitted_answer = snapshotToGrade.treasure_word.toUpperCase();
            rp.points_awarded = Number(q.points_override ?? db.settings.round3_points);
            rp.completed_at = serverReceivedAt.toISOString();

            attempt.status = 'completed';
            attempt.completed_rounds = 3;
            attempt.total_score = computeScore(db, String(attempt.id));
            attempt.finished_at = serverReceivedAt.toISOString();
            attempt.time_taken_seconds = elapsedSeconds;
            attempt.elapsed_time_at_finish = elapsedSeconds;

            db.results.push({
              id: crypto.randomUUID(),
              event_id: db.event.id,
              attempt_id: attempt.id,
              participant_id: p.id,
              participant_code: p.participant_code,
              selected_language: lang,
              question_set_code: attempt.question_set_code ?? null,
              treasure_word: snapshotToGrade.treasure_word.toUpperCase(),
              total_score: attempt.total_score,
              completed_rounds: 3,
              time_taken_seconds: elapsedSeconds,
              incorrect_attempts: attempt.incorrect_attempts_count,
              hints_used: attempt.hints_used_count,
              completion_status: 'completed',
              finalized_at: serverReceivedAt.toISOString(),
            });
            saveDb(dbPath, db);
            return sendJson(res, 200, {
              passed: true,
              eliminated: false,
              stdout,
              test_results: testResults,
              total_score: attempt.total_score,
              time_taken_seconds: elapsedSeconds,
              treasure_word: snapshotToGrade.treasure_word.toUpperCase(),
              question_set_code: attempt.question_set_code ?? null,
              mode: evaluationMode,
            });
          }

          if (route === 'expire-attempt' && req.method === 'POST') {
            const p = getParticipant();
            if (!p) return sendJson(res, 401, { error: 'Unauthorized' });
            const attempt = db.participant_attempts.filter((a) => a.participant_id === p.id).slice(-1)[0];
            if (!attempt) return sendJson(res, 404, { error: 'Not found' });
            if (attempt.status !== 'in_progress') {
              return sendJson(res, 200, { status: attempt.status, already_finalized: true });
            }
            const deadlineMs = new Date(String(attempt.deadline_at)).getTime();
            if (Date.now() < deadlineMs) {
              return sendJson(res, 400, { error: 'Deadline not yet reached.' });
            }
            const timeTaken = Math.max(
              0,
              Math.round((deadlineMs - new Date(String(attempt.started_at)).getTime()) / 1000),
            );
            attempt.status = 'time_expired';
            attempt.finished_at = attempt.deadline_at;
            attempt.time_taken_seconds = timeTaken;
            attempt.elapsed_time_at_finish = timeTaken;
            db.results.push({
              id: crypto.randomUUID(),
              event_id: db.event.id,
              attempt_id: attempt.id,
              participant_id: p.id,
              participant_code: p.participant_code,
              selected_language: attempt.selected_language ?? p.preferred_language ?? 'python',
              total_score: attempt.total_score,
              completed_rounds: attempt.completed_rounds,
              time_taken_seconds: timeTaken,
              incorrect_attempts: attempt.incorrect_attempts_count,
              hints_used: attempt.hints_used_count,
              completion_status: 'time_expired',
              finalized_at: attempt.deadline_at,
            });
            saveDb(dbPath, db);
            return sendJson(res, 200, { status: 'time_expired', total_score: attempt.total_score });
          }

          // Admin Auth (Local Dev Mode)
          if (route === 'admin/login' && req.method === 'POST') {
            const email = String(body.email ?? '').trim().toLowerCase();
            const password = String(body.password ?? '');
            const admin = db.admin_users.find((a) => a.email === email && a.is_active);
            if (!admin || !verifyPassword(password, admin.password_hash)) {
              return sendJson(res, 401, {
                error:
                  db.admin_users.length === 0
                    ? 'No local admin account exists yet. Run: npm run dev:create-admin'
                    : 'Invalid administrator email or password.',
              });
            }
            const token = crypto.randomBytes(32).toString('hex');
            db.admin_sessions[hashToken(token)] = admin.id;
            saveDb(dbPath, db);
            return sendJson(res, 200, {
              access_token: token,
              admin: { id: admin.id, email: admin.email, full_name: admin.full_name, role: admin.role },
            });
          }

          if (route === 'admin/forgot-password' && req.method === 'POST') {
            return sendJson(res, 200, {
              message:
                'In local development mode, run `npm run dev:create-admin` to reset or create an organizer account. In production, Supabase sends a password recovery link.',
            });
          }

          if (route === 'admin-actions' && req.method === 'POST') {
            const auth = String(req.headers.authorization ?? '');
            const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
            const adminId = token ? db.admin_sessions[hashToken(token)] : undefined;
            const admin = adminId ? db.admin_users.find((a) => a.id === adminId && a.is_active) : undefined;
            if (!admin) return sendJson(res, 403, { error: 'Forbidden: Active administrator session required.' });

            const action = String(body.action ?? '');
            const log = (act: string, targetType?: string, targetId?: string, details: Record<string, unknown> = {}) => {
              db.admin_activity_logs.unshift({
                id: crypto.randomUUID(),
                admin_user_id: admin.id,
                action: act,
                target_type: targetType ?? null,
                target_id: targetId ?? null,
                details,
                created_at: new Date().toISOString(),
              });
            };

            if (action === 'get_dashboard') {
              return sendJson(res, 200, {
                admin: { id: admin.id, email: admin.email, full_name: admin.full_name, role: admin.role },
                event: db.event,
                settings: db.settings,
                question_sets: db.question_sets,
                participants: [...db.participants].reverse(),
                attempts: db.participant_attempts,
                results: db.results,
                logs: db.admin_activity_logs.slice(0, 25),
                announcements: db.announcements.slice(0, 10),
                reset_audit_logs: db.admin_reset_audit_log.slice(0, 25),
                pending_reviews: db.round_progress.filter((r) => r.submission_status === 'pending_review'),
              });
            }

            if (action === 'get_participant_details') {
              const pid = String(body.participant_id ?? '');
              const participant = db.participants.find((p) => p.id === pid) ?? null;
              const attempts = db.participant_attempts.filter((a) => a.participant_id === pid);
              const attemptIds = new Set(attempts.map((a) => a.id));
              return sendJson(res, 200, {
                participant,
                attempts,
                round_progress: db.round_progress.filter((r) => attemptIds.has(r.attempt_id)),
                clues: db.participant_clues.filter((c) => attemptIds.has(c.attempt_id)),
                hints: db.hint_usage.filter((h) => attemptIds.has(h.attempt_id)),
                code_submissions: db.code_submissions.filter((s) => attemptIds.has(s.attempt_id)),
                reset_audit_logs: db.admin_reset_audit_log.filter((r) => r.participant_id === pid),
              });
            }

            if (action === 'reset_participant_attempt') {
              const pid = String(body.participant_id ?? '');
              const resetReason = String(body.reason ?? '').trim();
              const confirmed = Boolean(body.confirm_reset);
              if (!confirmed) {
                return sendJson(res, 400, { error: 'Explicit confirmation is required to authorize a fresh attempt.' });
              }
              if (!resetReason) {
                return sendJson(res, 400, { error: 'A recorded organizer reason is required to grant a fresh attempt.' });
              }

              const prevAttempt = db.participant_attempts.filter((a) => a.participant_id === pid).slice(-1)[0];
              if (prevAttempt) {
                db.admin_reset_audit_log.unshift({
                  id: crypto.randomUUID(),
                  participant_id: pid,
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
                  created_at: new Date().toISOString(),
                });
              }

              const attIds = new Set(db.participant_attempts.filter((a) => a.participant_id === pid).map((a) => a.id));
              db.participant_attempts = db.participant_attempts.filter((a) => a.participant_id !== pid);
              db.round_progress = db.round_progress.filter((r) => !attIds.has(r.attempt_id));
              db.participant_clues = db.participant_clues.filter((c) => !attIds.has(c.attempt_id));
              db.hint_usage = db.hint_usage.filter((h) => !attIds.has(h.attempt_id));
              db.code_submissions = db.code_submissions.filter((s) => !attIds.has(s.attempt_id));
              db.results = db.results.filter((r) => r.participant_id !== pid);
              const p = db.participants.find((item) => item.id === pid);
              if (p) {
                p.is_disqualified = false;
                p.disqualification_reason = null;
                if (body.reset_language) p.preferred_language = null;
              }
              log('reset_participant_attempt', 'participant', pid, {
                reason: resetReason,
                previous_status: prevAttempt?.status ?? 'none',
                previous_eliminated_round: prevAttempt?.eliminated_round ?? null,
              });
              saveDb(dbPath, db);
              return sendJson(res, 200, { success: true });
            }

            if (action === 'disqualify_participant') {
              const pid = String(body.participant_id ?? '');
              const reason = String(body.reason ?? 'Disqualified by organizer');
              const p = db.participants.find((item) => item.id === pid);
              if (p) {
                p.is_disqualified = true;
                p.disqualification_reason = reason;
              }
              for (const a of db.participant_attempts) {
                if (a.participant_id === pid) {
                  a.status = 'disqualified';
                  a.finished_at = new Date().toISOString();
                }
              }
              for (const r of db.results) {
                if (r.participant_id === pid) r.completion_status = 'disqualified';
              }
              log('disqualify_participant', 'participant', pid, { reason });
              saveDb(dbPath, db);
              return sendJson(res, 200, { success: true });
            }

            if (action === 'update_event_and_settings') {
              if (body.event_patch && typeof body.event_patch === 'object') {
                Object.assign(db.event, body.event_patch);
              }
              if (body.settings_patch && typeof body.settings_patch === 'object') {
                const sp = body.settings_patch as Record<string, unknown>;
                if (sp.leaderboard_frozen === true && !db.settings.leaderboard_frozen) {
                  db.frozen_leaderboard_snapshot = computeRankedLeaderboard(db);
                } else if (sp.leaderboard_frozen === false) {
                  db.frozen_leaderboard_snapshot = null;
                }
                Object.assign(db.settings, sp);
              }
              log('update_event_settings', 'event', String(db.event.id));
              saveDb(dbPath, db);
              return sendJson(res, 200, { success: true });
            }

            if (action === 'control_competition') {
              const cmd = String(body.command ?? '');
              if (cmd === 'open_registration') db.settings.registration_open = true;
              else if (cmd === 'close_registration') db.settings.registration_open = false;
              else if (cmd === 'start_competition') db.settings.competition_status = 'live';
              else if (cmd === 'pause_competition') db.settings.competition_status = 'paused';
              else if (cmd === 'resume_competition') db.settings.competition_status = 'live';
              else if (cmd === 'end_competition') db.settings.competition_status = 'ended';
              else if (cmd === 'publish_results') db.settings.results_published = true;
              else if (cmd === 'unpublish_results') db.settings.results_published = false;
              else if (cmd === 'reset_competition') {
                db.participant_attempts = [];
                db.round_progress = [];
                db.participant_clues = [];
                db.hint_usage = [];
                db.code_submissions = [];
                db.results = [];
                db.frozen_leaderboard_snapshot = null;
                db.settings.competition_status = 'waiting';
                db.settings.results_published = false;
              } else {
                return sendJson(res, 400, { error: 'Unknown competition command.' });
              }
              log(`control:${cmd}`, 'event', String(db.event.id));
              saveDb(dbPath, db);
              return sendJson(res, 200, { success: true });
            }

            if (action === 'post_announcement') {
              const msg = String(body.message ?? '').trim();
              const sev = String(body.severity ?? 'info');
              if (!msg) return sendJson(res, 400, { error: 'Message required.' });
              for (const a of db.announcements) a.is_active = false;
              db.announcements.unshift({
                id: crypto.randomUUID(),
                event_id: db.event.id,
                message: msg,
                severity: sev,
                is_active: true,
                created_at: new Date().toISOString(),
              });
              log('post_announcement', 'announcement', String(db.event.id), { msg });
              saveDb(dbPath, db);
              return sendJson(res, 200, { success: true });
            }

            if (action === 'list_question_sets') {
              return sendJson(res, 200, {
                question_sets: db.question_sets,
                questions: db.questions,
                question_answers: db.question_answers,
              });
            }

            if (action === 'save_question_set') {
              const setPayload = body.question_set as Record<string, unknown>;
              const rounds = body.rounds as Array<{
                question: Record<string, unknown>;
                answer: Record<string, unknown>;
              }>;
              const r3 = rounds.find((r) => Number(r.question.round_number) === 3);
              const setLang = String(setPayload.programming_language ?? 'python').toLowerCase();
              if (r3 && setLang === 'python') {
                const expected = String(r3.answer.expected_output ?? '');
                const corrected = String(r3.answer.corrected_code ?? '');
                const hidden = (r3.answer.hidden_test_cases as HiddenTestCase[]) ?? [];
                const check = validateFinalSubmission(corrected, expected, expected, hidden);
                if (!check.passed) {
                  return sendJson(res, 400, {
                    error: `Round 3 Python verification failed: ${check.error ?? 'Output mismatch'}`,
                  });
                }
              }

              let setRow = db.question_sets.find((s) => s.code === setPayload.code);
              if (setRow) {
                Object.assign(setRow, setPayload);
              } else {
                setRow = { id: crypto.randomUUID(), ...setPayload, created_at: new Date().toISOString() };
                db.question_sets.push(setRow);
              }

              for (const r of rounds) {
                let qRow = db.questions.find(
                  (q) => q.question_set_id === setRow!.id && Number(q.round_number) === Number(r.question.round_number),
                );
                if (qRow) {
                  Object.assign(qRow, r.question);
                } else {
                  qRow = { id: crypto.randomUUID(), ...r.question, question_set_id: setRow.id };
                  db.questions.push(qRow);
                }
                let aRow = db.question_answers.find((a) => a.question_id === qRow!.id);
                if (aRow) {
                  Object.assign(aRow, r.answer);
                } else {
                  aRow = { id: crypto.randomUUID(), ...r.answer, question_id: qRow.id };
                  db.question_answers.push(aRow);
                }
              }
              log('save_question_set', 'question_set', String(setRow.id), { code: setRow.code });
              saveDb(dbPath, db);
              return sendJson(res, 200, { success: true, question_set: setRow });
            }

            if (action === 'toggle_question_set') {
              const id = String(body.id ?? '');
              const qs = db.question_sets.find((s) => s.id === id);
              if (qs) qs.is_active = Boolean(body.is_active);
              log('toggle_question_set', 'question_set', id, { is_active: Boolean(body.is_active) });
              saveDb(dbPath, db);
              return sendJson(res, 200, { success: true });
            }

            if (action === 'list_admins') {
              return sendJson(res, 200, {
                admins: db.admin_users.map(({ password_hash: _ph, ...safe }) => safe),
              });
            }

            if (action === 'manage_admin') {
              if (admin.role !== 'owner') {
                return sendJson(res, 403, { error: 'Only the owner administrator can add or remove admins.' });
              }
              if (body.operation === 'create') {
                const email = String(body.email ?? '').trim().toLowerCase();
                const password = String(body.password ?? '');
                const fullName = String(body.full_name ?? 'VVIT Organizer');
                if (!email || password.length < 8) {
                  return sendJson(res, 400, { error: 'Valid email and password (min 8 chars) required.' });
                }
                if (db.admin_users.some((a) => a.email === email)) {
                  return sendJson(res, 409, { error: 'Admin email already exists.' });
                }
                db.admin_users.push({
                  id: crypto.randomUUID(),
                  email,
                  full_name: fullName,
                  role: 'admin',
                  password_hash: hashPassword(password),
                  is_active: true,
                  created_at: new Date().toISOString(),
                });
                log('create_admin', 'admin_user', email);
                saveDb(dbPath, db);
                return sendJson(res, 200, { success: true });
              }
              if (body.operation === 'remove') {
                const targetId = String(body.admin_id ?? '');
                if (targetId === admin.id) return sendJson(res, 400, { error: 'Cannot deactivate owner account.' });
                const target = db.admin_users.find((a) => a.id === targetId);
                if (target) target.is_active = false;
                log('deactivate_admin', 'admin_user', targetId);
                saveDb(dbPath, db);
                return sendJson(res, 200, { success: true });
              }
            }

            return sendJson(res, 400, { error: `Unknown admin action: ${action}` });
          }

          return sendJson(res, 404, { error: 'Endpoint not found' });
        } catch (err) {
          return sendJson(res, 500, { error: err instanceof Error ? err.message : 'Local API error' });
        }
      });
    },
  };
}
