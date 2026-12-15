import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Eye, RotateCcw, Search, ShieldX, X } from 'lucide-react';
import { PixelButton } from '../../components/common/PixelButton';
import { PixelCard } from '../../components/common/PixelCard';
import { apiClient } from '../../services/apiClient';
import { exportToCsv, exportToExcel } from '../../utils/exportData';
import { formatDateTimeIST, formatDurationSeconds } from '../../utils/formatters';

interface RawDash {
  participants: Array<Record<string, unknown>>;
  attempts: Array<Record<string, unknown>>;
  results: Array<Record<string, unknown>>;
  question_sets?: Array<Record<string, unknown>>;
}

interface ParticipantDetailPayload {
  participant: Record<string, unknown>;
  attempts: Array<Record<string, unknown>>;
  round_progress: Array<Record<string, unknown>>;
  clues: Array<Record<string, unknown>>;
  hints: Array<Record<string, unknown>>;
  code_submissions: Array<Record<string, unknown>>;
  reset_audit_logs?: Array<Record<string, unknown>>;
}

export function AdminParticipantsPage() {
  const [raw, setRaw] = useState<RawDash | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('all');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [roundFilter, setRoundFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'registered' | 'score' | 'time'>('registered');

  const [detail, setDetail] = useState<ParticipantDetailPayload | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'reset' | 'disqualify';
    participantId: string;
    label: string;
  } | null>(null);
  const [actionReason, setActionReason] = useState('');
  const [resetLanguageAlso, setResetLanguageAlso] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await apiClient.adminAction<RawDash>('get_dashboard');
      setRaw(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const rows = useMemo(() => {
    const participants = raw?.participants ?? [];
    const attempts = raw?.attempts ?? [];
    const results = raw?.results ?? [];
    const setCodeMap = new Map((raw?.question_sets ?? []).map((s) => [String(s.id), String(s.code)]));

    const ranked = [...results]
      .filter((r) => r.completion_status !== 'disqualified' && r.completion_status !== 'eliminated')
      .sort((a, b) => {
        if (Number(b.total_score) !== Number(a.total_score)) return Number(b.total_score) - Number(a.total_score);
        if (Number(b.completed_rounds) !== Number(a.completed_rounds)) {
          return Number(b.completed_rounds) - Number(a.completed_rounds);
        }
        return Number(a.time_taken_seconds) - Number(b.time_taken_seconds);
      });
    const rankMap = new Map<string, number>();
    ranked.forEach((r, idx) => rankMap.set(String(r.participant_id), idx + 1));

    const merged = participants.map((p) => {
      const pAttempts = attempts.filter((a) => a.participant_id === p.id);
      const latest = pAttempts[pAttempts.length - 1];
      const resultRow = results.find((r) => r.attempt_id === latest?.id);
      const regIST = formatDateTimeIST(String(p.registered_at ?? ''));
      const startIST = formatDateTimeIST(latest?.started_at ? String(latest.started_at) : null);
      const finishRaw = latest?.finished_at ?? resultRow?.finalized_at ?? null;
      const finishIST = formatDateTimeIST(finishRaw ? String(finishRaw) : null);
      const compRounds = Number(latest?.completed_rounds ?? 0);
      const status = p.is_disqualified
        ? 'disqualified'
        : String(latest?.status ?? 'not_started');
      const selectedLanguage = String(latest?.selected_language ?? p.preferred_language ?? '');
      const assignedSetCode =
        String(latest?.question_set_code ?? resultRow?.question_set_code ?? '') ||
        (latest?.question_set_id ? setCodeMap.get(String(latest.question_set_id)) ?? '—' : '—');

      return {
        id: String(p.id),
        participant_code: String(p.participant_code),
        full_name: String(p.full_name ?? '—'),
        email: String(p.email),
        roll_number: String(p.roll_number),
        year_of_study: String(p.year_of_study),
        selected_language: selectedLanguage || 'unselected',
        assigned_set: assignedSetCode,
        language_locked: Boolean(latest?.language_locked),
        eliminated_round: latest?.eliminated_round ? Number(latest.eliminated_round) : null,
        reg_date: regIST.date,
        reg_time: regIST.time,
        start_time: latest?.started_at ? `${startIST.date} ${startIST.time}` : '—',
        completion_timestamp: finishRaw ? `${finishIST.date} ${finishIST.time}` : '—',
        current_round: latest ? Number(latest.current_round ?? 1) : 0,
        r1_status: compRounds >= 1 ? 'Completed' : latest ? 'In Progress' : 'Not Started',
        r2_status: compRounds >= 2 ? 'Completed' : compRounds === 1 ? 'Unlocked' : 'Locked',
        r3_status: compRounds >= 3 ? 'Completed' : compRounds === 2 ? 'Unlocked' : 'Locked',
        hints_used: Number(latest?.hints_used_count ?? 0),
        incorrect_attempts: Number(latest?.incorrect_attempts_count ?? 0),
        total_score: Number(latest?.total_score ?? 0),
        time_taken_seconds: latest?.time_taken_seconds !== null && latest?.time_taken_seconds !== undefined
          ? Number(latest.time_taken_seconds)
          : null,
        status,
        rank: rankMap.get(String(p.id)) ?? null,
      };
    });

    const filtered = merged.filter((row) => {
      const q = search.trim().toLowerCase();
      if (
        q &&
        !row.full_name.toLowerCase().includes(q) &&
        !row.email.toLowerCase().includes(q) &&
        !row.roll_number.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (yearFilter !== 'all' && row.year_of_study !== yearFilter) return false;
      if (languageFilter !== 'all' && row.selected_language !== languageFilter) return false;
      if (roundFilter !== 'all' && String(row.current_round) !== roundFilter) return false;
      if (statusFilter !== 'all' && row.status !== statusFilter) return false;
      return true;
    });

    if (sortBy === 'score') {
      filtered.sort((a, b) => b.total_score - a.total_score);
    } else if (sortBy === 'time') {
      filtered.sort(
        (a, b) => (a.time_taken_seconds ?? Number.MAX_SAFE_INTEGER) - (b.time_taken_seconds ?? Number.MAX_SAFE_INTEGER),
      );
    }
    return filtered;
  }, [raw, search, yearFilter, languageFilter, roundFilter, statusFilter, sortBy]);

  const handleOpenDetails = async (participantId: string) => {
    const res = await apiClient.adminAction<ParticipantDetailPayload>('get_participant_details', {
      participant_id: participantId,
    });
    setDetail(res);
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    const cleanReason = actionReason.trim();
    if (confirmAction.type === 'reset') {
      if (!cleanReason) return;
      await apiClient.adminAction('reset_participant_attempt', {
        participant_id: confirmAction.participantId,
        confirm_reset: true,
        reason: cleanReason,
        reset_language: resetLanguageAlso,
      });
    } else {
      await apiClient.adminAction('disqualify_participant', {
        participant_id: confirmAction.participantId,
        reason: cleanReason || 'Disqualified by organizer from Participant Management',
      });
    }
    setConfirmAction(null);
    setActionReason('');
    setResetLanguageAlso(false);
    await load();
  };

  const buildExportPayload = () => {
    const headers = [
      'S.No',
      'Participant ID',
      'Full Name',
      'Email Address',
      'Roll Number',
      'Year of Study',
      'Programming Language',
      'Assigned Question Set',
      'Current Round',
      'Round 1 Status',
      'Round 2 Status',
      'Round 3 Status',
      'Hints Used',
      'Final Score',
      'Time Taken',
      'Completion Status',
      'Elimination Round',
      'Completion Timestamp',
      'Rank',
    ];
    const exportRows = rows.map((r, idx) => [
      idx + 1,
      r.participant_code,
      r.full_name,
      r.email,
      r.roll_number,
      r.year_of_study,
      r.selected_language === 'unselected' ? '—' : r.selected_language.toUpperCase(),
      r.assigned_set,
      r.current_round || '-',
      r.r1_status,
      r.r2_status,
      r.r3_status,
      r.hints_used,
      r.total_score,
      r.time_taken_seconds !== null ? formatDurationSeconds(r.time_taken_seconds) : '—',
      r.status,
      r.eliminated_round ? `Round ${r.eliminated_round}` : '—',
      r.completion_timestamp,
      r.rank ?? '—',
    ]);
    return { headers, exportRows };
  };

  if (loading) {
    return <div className="py-12 text-center font-display text-xs text-[#FFAB69]">LOADING PARTICIPANTS...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold uppercase text-[#FFF4EA]">PARTICIPANT MANAGEMENT</h1>
          <p className="mt-1 text-xs text-[#C8BDB5]">
            Inspect registrations, round submissions, code attempts, and export official sheets.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <PixelButton
            variant="secondary"
            size="sm"
            onClick={() => {
              const { headers, exportRows } = buildExportPayload();
              exportToCsv('hack-the-code-participants.csv', headers, exportRows);
            }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </PixelButton>
          <PixelButton
            variant="primary"
            size="sm"
            onClick={() => {
              const { headers, exportRows } = buildExportPayload();
              exportToExcel('hack-the-code-results.xlsx', 'Participants', headers, exportRows);
            }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Excel</span>
          </PixelButton>
        </div>
      </div>

      {/* Filters */}
      <PixelCard className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#FF8239]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or roll..."
            className="cyber-input w-full rounded-xl py-2 pl-9 pr-3 text-xs"
          />
        </div>
        <select
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
          className="cyber-input rounded-xl px-3 py-2 text-xs"
        >
          <option value="all">All Years</option>
          <option value="1st Year">1st Year</option>
          <option value="2nd Year">2nd Year</option>
          <option value="3rd Year">3rd Year</option>
          <option value="4th Year">4th Year</option>
        </select>
        <select
          value={languageFilter}
          onChange={(e) => setLanguageFilter(e.target.value)}
          className="cyber-input rounded-xl px-3 py-2 text-xs"
        >
          <option value="all">All Languages</option>
          <option value="c">C</option>
          <option value="java">Java</option>
          <option value="python">Python</option>
          <option value="unselected">Unselected</option>
        </select>
        <select
          value={roundFilter}
          onChange={(e) => setRoundFilter(e.target.value)}
          className="cyber-input rounded-xl px-3 py-2 text-xs"
        >
          <option value="all">All Rounds</option>
          <option value="1">Round 1</option>
          <option value="2">Round 2</option>
          <option value="3">Round 3</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="cyber-input rounded-xl px-3 py-2 text-xs"
        >
          <option value="all">All Statuses</option>
          <option value="not_started">Not Started</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="eliminated">Eliminated</option>
          <option value="time_expired">Time Expired</option>
          <option value="disqualified">Disqualified</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'registered' | 'score' | 'time')}
          className="cyber-input rounded-xl px-3 py-2 text-xs"
        >
          <option value="registered">Sort: Latest Registered</option>
          <option value="score">Sort: Highest Score</option>
          <option value="time">Sort: Fastest Time</option>
        </select>
      </PixelCard>

      {/* Clean Data Table */}
      <PixelCard className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left font-mono text-xs">
            <thead className="border-b border-[rgba(255,130,57,0.25)] bg-[#100D0B] uppercase text-[#FFAB69]">
              <tr>
                <th className="px-3 py-3">#</th>
                <th className="px-3 py-3">Participant ID</th>
                <th className="px-3 py-3">Full Name</th>
                <th className="px-3 py-3">Email Address</th>
                <th className="px-3 py-3">Roll Number</th>
                <th className="px-3 py-3">Year</th>
                <th className="px-3 py-3">Language</th>
                <th className="px-3 py-3">Question Set</th>
                <th className="px-3 py-3">Current Round</th>
                <th className="px-3 py-3">Final Score</th>
                <th className="px-3 py-3">Time Taken</th>
                <th className="px-3 py-3">Completion Status</th>
                <th className="px-3 py-3">Elim. Round</th>
                <th className="px-3 py-3">Completion Timestamp</th>
                <th className="px-3 py-3">Rank</th>
                <th className="px-3 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(255,130,57,0.12)]">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={16} className="px-4 py-10 text-center text-[#C8BDB5]">
                    No participants match the current filters.
                  </td>
                </tr>
              ) : (
                rows.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-[#241C17]/60">
                    <td className="px-3 py-2.5 text-[#C8BDB5]">{idx + 1}</td>
                    <td className="px-3 py-2.5 font-bold text-[#FF8239]">{r.participant_code}</td>
                    <td className="px-3 py-2.5 font-semibold text-[#FFF4EA]">{r.full_name}</td>
                    <td className="px-3 py-2.5 text-[#FFF4EA]">{r.email}</td>
                    <td className="px-3 py-2.5 text-[#FFF4EA]">{r.roll_number}</td>
                    <td className="px-3 py-2.5 text-[#C8BDB5]">{r.year_of_study}</td>
                    <td className="px-3 py-2.5 font-bold uppercase text-[#FFAB69]">
                      {r.selected_language === 'unselected' ? '—' : r.selected_language}
                    </td>
                    <td className="px-3 py-2.5 text-[#C8BDB5]">{r.assigned_set}</td>
                    <td className="px-3 py-2.5 text-[#FFF4EA]">{r.current_round || '—'}</td>
                    <td className="px-3 py-2.5 font-bold text-[#FFAB69]">{r.total_score}</td>
                    <td className="px-3 py-2.5 text-[#C8BDB5]">
                      {r.time_taken_seconds !== null ? formatDurationSeconds(r.time_taken_seconds) : '—'}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] uppercase ${
                          r.status === 'completed'
                            ? 'border-emerald-400/50 text-emerald-300'
                            : r.status === 'disqualified' || r.status === 'time_expired' || r.status === 'eliminated'
                              ? 'border-[#FF5757]/50 text-[#FF5757]'
                              : 'border-[#FF8239]/50 text-[#FFAB69]'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-[#FF5757]">
                      {r.eliminated_round ? `Round ${r.eliminated_round}` : '—'}
                    </td>
                    <td className="px-3 py-2.5 text-[#C8BDB5]">{r.completion_timestamp}</td>
                    <td className="px-3 py-2.5 text-[#FFF4EA]">{r.rank ? `#${r.rank}` : '—'}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          title="Inspect Details & Code"
                          onClick={() => void handleOpenDetails(r.id)}
                          className="rounded-lg border border-[#FF8239]/50 p-1.5 text-[#FFAB69] hover:bg-[#FF8239]/15"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Reset Attempt"
                          onClick={() =>
                            setConfirmAction({ type: 'reset', participantId: r.id, label: r.roll_number })
                          }
                          className="rounded-lg border border-amber-400/50 p-1.5 text-amber-300 hover:bg-amber-400/15"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Disqualify Participant"
                          onClick={() =>
                            setConfirmAction({ type: 'disqualify', participantId: r.id, label: r.roll_number })
                          }
                          className="rounded-lg border border-[#FF5757]/50 p-1.5 text-[#FF5757] hover:bg-[#FF5757]/15"
                        >
                          <ShieldX className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </PixelCard>

      {/* Participant Details Modal */}
      <AnimatePresence>
        {detail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div initial={{ scale: 0.94 }} animate={{ scale: 1 }} exit={{ scale: 0.94 }} className="w-full max-w-3xl">
              <PixelCard glow="orange" className="max-h-[88vh] overflow-y-auto p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-sm font-bold text-[#FFAB69]">
                    PARTICIPANT INSPECTOR: {String(detail.participant?.roll_number ?? '')}
                  </h2>
                  <button type="button" onClick={() => setDetail(null)}>
                    <X className="h-5 w-5 text-[#C8BDB5]" />
                  </button>
                </div>

                <div className="space-y-4 font-mono text-xs">
                  <div className="grid grid-cols-2 gap-3 rounded-xl border border-[rgba(255,130,57,0.22)] bg-[#09090A] p-3.5">
                    <div>Email: {String(detail.participant?.email ?? '')}</div>
                    <div>ID: {String(detail.participant?.participant_code ?? '')}</div>
                    <div>Year: {String(detail.participant?.year_of_study ?? '')}</div>
                    <div>Name: {String(detail.participant?.full_name ?? 'N/A')}</div>
                  </div>

                  <div>
                    <p className="mb-2 font-bold text-[#FF8239]">ROUND ANSWERS</p>
                    {detail.round_progress.map((rp) => (
                      <div key={String(rp.id)} className="mb-1.5 rounded-xl border border-[rgba(255,130,57,0.2)] bg-[#09090A] p-2.5">
                        Round {String(rp.round_number)}: <span className="text-[#FFAB69]">{String(rp.status)}</span> |
                        Answer: <span className="text-[#FFF4EA]">{String(rp.submitted_answer ?? '—')}</span> | Wrong:{' '}
                        {String(rp.incorrect_attempts)}
                      </div>
                    ))}
                  </div>

                  <div>
                    <p className="mb-2 font-bold text-[#FF8239]">SUBMITTED CODE HISTORY</p>
                    {detail.code_submissions.length === 0 ? (
                      <p className="text-[#C8BDB5]">No code submissions yet.</p>
                    ) : (
                      detail.code_submissions.map((sub) => (
                        <div key={String(sub.id)} className="mb-3 rounded-xl border border-[rgba(255,130,57,0.2)] bg-[#09090A] p-3">
                          <div className="mb-2 flex justify-between">
                            <span>Word: {String(sub.submitted_word)}</span>
                            <span className={sub.passed_hidden_tests ? 'text-emerald-400' : 'text-[#FF5757]'}>
                              {sub.passed_hidden_tests ? 'PASSED' : 'FAILED'}
                            </span>
                          </div>
                          <pre className="overflow-x-auto text-[11px] text-[#C8BDB5]">{String(sub.submitted_code)}</pre>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </PixelCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Dialog with Mandatory Audited Reset Reason (Section 10A) */}
      <AnimatePresence>
        {confirmAction && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <PixelCard glow="orange" className="w-full max-w-md space-y-4 p-6">
              <h3 className="font-display text-sm font-bold text-[#FF5757]">
                {confirmAction.type === 'reset' ? 'AUTHORIZE AUDITED ATTEMPT RESET' : 'CONFIRM DISQUALIFICATION'}
              </h3>
              <p className="text-sm text-[#C8BDB5]">
                {confirmAction.type === 'reset'
                  ? `Grant a fresh attempt for ${confirmAction.label}? The previous attempt score, status, and timestamp will be preserved permanently in the audit log.`
                  : `Disqualify participant ${confirmAction.label}? They will be removed from rankings and blocked from continuing.`}
              </p>
              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase text-[#FFAB69]">
                  {confirmAction.type === 'reset' ? 'Recorded Reason (Required) *' : 'Disqualification Reason'}
                </label>
                <textarea
                  rows={2}
                  value={actionReason}
                  onChange={(e) => setActionReason(e.target.value)}
                  placeholder="Enter organizer audit reason..."
                  className="cyber-input w-full rounded-xl p-2.5 font-mono text-xs"
                />
              </div>
              {confirmAction.type === 'reset' && (
                <label className="flex items-center gap-2 font-mono text-xs text-[#FFF4EA]">
                  <input
                    type="checkbox"
                    checked={resetLanguageAlso}
                    onChange={(e) => setResetLanguageAlso(e.target.checked)}
                    className="accent-[#FF8239]"
                  />
                  <span>Also unlock language choice (/select-language)</span>
                </label>
              )}
              <div className="flex justify-end gap-3">
                <PixelButton
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setConfirmAction(null);
                    setActionReason('');
                    setResetLanguageAlso(false);
                  }}
                >
                  Cancel
                </PixelButton>
                <PixelButton
                  variant="danger"
                  size="sm"
                  disabled={confirmAction.type === 'reset' && !actionReason.trim()}
                  onClick={() => void handleConfirmAction()}
                >
                  {confirmAction.type === 'reset' ? 'Confirm Audited Reset' : 'Confirm'}
                </PixelButton>
              </div>
            </PixelCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
