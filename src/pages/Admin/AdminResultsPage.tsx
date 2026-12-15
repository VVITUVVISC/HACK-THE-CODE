import { useCallback, useEffect, useMemo, useState } from 'react';
import { Award, Download, Eye, EyeOff, Snowflake } from 'lucide-react';
import { PixelButton } from '../../components/common/PixelButton';
import { PixelCard } from '../../components/common/PixelCard';
import { useEvent } from '../../context/EventContext';
import { apiClient } from '../../services/apiClient';
import { exportToCsv, exportToExcel } from '../../utils/exportData';
import { formatDurationSeconds } from '../../utils/formatters';

interface RawData {
  participants: Array<Record<string, unknown>>;
  results: Array<Record<string, unknown>>;
}

export function AdminResultsPage() {
  const { settings, refreshEvent } = useEvent();
  const [data, setData] = useState<RawData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await apiClient.adminAction<RawData>('get_dashboard');
      setData(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const ranked = useMemo(() => {
    const pMap = new Map((data?.participants ?? []).map((p) => [String(p.id), p]));
    // Section 10A: Exclude eliminated and disqualified participants from winning rankings
    const rows = [...(data?.results ?? [])]
      .filter((r) => r.completion_status !== 'disqualified' && r.completion_status !== 'eliminated')
      .sort((a, b) => {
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
        return Number(a.hints_used) - Number(b.hints_used);
      });

    return rows.map((r, idx) => {
      const p = pMap.get(String(r.participant_id));
      return {
        rank: idx + 1,
        participant_code: String(r.participant_code),
        full_name: String(p?.full_name ?? '—'),
        selected_language: String(r.selected_language ?? p?.preferred_language ?? 'python').toUpperCase(),
        question_set_code: String(r.question_set_code ?? '—'),
        roll_number: String(p?.roll_number ?? '—'),
        email: String(p?.email ?? '—'),
        year_of_study: String(p?.year_of_study ?? '—'),
        total_score: Number(r.total_score),
        completed_rounds: Number(r.completed_rounds),
        time_taken_seconds: Number(r.time_taken_seconds),
        incorrect_attempts: Number(r.incorrect_attempts),
        hints_used: Number(r.hints_used),
        status: String(r.completion_status),
      };
    });
  }, [data]);

  const excludedCount = useMemo(
    () =>
      (data?.results ?? []).filter(
        (r) => r.completion_status === 'eliminated' || r.completion_status === 'disqualified',
      ).length,
    [data],
  );

  const togglePublish = async () => {
    await apiClient.adminAction('control_competition', {
      command: settings?.results_published ? 'unpublish_results' : 'publish_results',
    });
    await refreshEvent();
  };

  const toggleVisibility = async () => {
    await apiClient.adminAction('update_event_and_settings', {
      settings_patch: { leaderboard_visible: !settings?.leaderboard_visible },
    });
    await refreshEvent();
  };

  const toggleFreeze = async () => {
    await apiClient.adminAction('update_event_and_settings', {
      settings_patch: { leaderboard_frozen: !settings?.leaderboard_frozen },
    });
    await refreshEvent();
  };

  if (loading) {
    return <div className="py-12 text-center font-display text-xs text-[#FFAB69]">COMPUTING OFFICIAL RESULTS...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold uppercase text-[#FFF4EA]">RESULTS MANAGEMENT</h1>
          <p className="mt-1 text-xs text-[#C8BDB5]">
            Sorted by Score &gt; Rounds &gt; Time &gt; Fewer Wrong &gt; Fewer Hints.{' '}
            {excludedCount > 0 && (
              <span className="text-[#FFAB69]">
                ({excludedCount} eliminated/disqualified participant{excludedCount === 1 ? '' : 's'} excluded from winning ranks.)
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <PixelButton variant={settings?.results_published ? 'ghost' : 'primary'} size="sm" onClick={() => void togglePublish()}>
            <Award className="h-3.5 w-3.5" />
            <span>{settings?.results_published ? 'Unpublish Results' : 'Publish Final Results'}</span>
          </PixelButton>
          <PixelButton variant="secondary" size="sm" onClick={() => void toggleVisibility()}>
            {settings?.leaderboard_visible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{settings?.leaderboard_visible ? 'Hide Leaderboard' : 'Show Leaderboard'}</span>
          </PixelButton>
          <PixelButton variant="ghost" size="sm" onClick={() => void toggleFreeze()}>
            <Snowflake className="h-3.5 w-3.5" />
            <span>{settings?.leaderboard_frozen ? 'Unfreeze' : 'Freeze'}</span>
          </PixelButton>
          <PixelButton
            variant="outline-green"
            size="sm"
            onClick={() => {
              const headers = ['Rank', 'Participant ID', 'Full Name', 'Language', 'Question Set', 'Roll Number', 'Email', 'Year', 'Score', 'Rounds', 'Time', 'Wrong', 'Hints', 'Status'];
              const rows = ranked.map((r) => [
                r.rank, r.participant_code, r.full_name, r.selected_language, r.question_set_code, r.roll_number, r.email, r.year_of_study,
                r.total_score, r.completed_rounds, formatDurationSeconds(r.time_taken_seconds),
                r.incorrect_attempts, r.hints_used, r.status,
              ]);
              exportToCsv('hack-the-code-official-results.csv', headers, rows);
            }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>CSV</span>
          </PixelButton>
          <PixelButton
            variant="primary"
            size="sm"
            onClick={() => {
              const headers = ['Rank', 'Participant ID', 'Full Name', 'Language', 'Question Set', 'Roll Number', 'Email', 'Year', 'Score', 'Rounds', 'Time', 'Wrong', 'Hints', 'Status'];
              const rows = ranked.map((r) => [
                r.rank, r.participant_code, r.full_name, r.selected_language, r.question_set_code, r.roll_number, r.email, r.year_of_study,
                r.total_score, r.completed_rounds, formatDurationSeconds(r.time_taken_seconds),
                r.incorrect_attempts, r.hints_used, r.status,
              ]);
              exportToExcel('hack-the-code-official-results.xlsx', 'Official Results', headers, rows);
            }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Excel</span>
          </PixelButton>
        </div>
      </div>

      <PixelCard className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left font-mono text-xs">
            <thead className="border-b border-[rgba(255,130,57,0.25)] bg-[#100D0B] uppercase text-[#FFAB69]">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Participant ID</th>
                <th className="px-4 py-3">Full Name</th>
                <th className="px-4 py-3">Lang</th>
                <th className="px-4 py-3">Set</th>
                <th className="px-4 py-3">Roll Number</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Year</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Rounds</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Wrong</th>
                <th className="px-4 py-3">Hints</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(255,130,57,0.12)]">
              {ranked.length === 0 ? (
                <tr>
                  <td colSpan={14} className="px-4 py-10 text-center text-[#C8BDB5]">
                    No finalized results yet.
                  </td>
                </tr>
              ) : (
                ranked.map((r) => (
                  <tr key={r.participant_code} className="hover:bg-[#241C17]/60">
                    <td className="px-4 py-3 font-bold text-[#FF8239]">#{r.rank}</td>
                    <td className="px-4 py-3 text-[#FFF4EA]">{r.participant_code}</td>
                    <td className="px-4 py-3 font-semibold text-[#FFF4EA]">{r.full_name}</td>
                    <td className="px-4 py-3 text-[#FFAB69]">{r.selected_language}</td>
                    <td className="px-4 py-3 text-[#C8BDB5]">{r.question_set_code}</td>
                    <td className="px-4 py-3 text-[#FFF4EA]">{r.roll_number}</td>
                    <td className="px-4 py-3 text-[#C8BDB5]">{r.email}</td>
                    <td className="px-4 py-3 text-[#C8BDB5]">{r.year_of_study}</td>
                    <td className="px-4 py-3 font-bold text-[#FFAB69]">{r.total_score}</td>
                    <td className="px-4 py-3 text-[#C8BDB5]">{r.completed_rounds}/3</td>
                    <td className="px-4 py-3 text-[#C8BDB5]">{formatDurationSeconds(r.time_taken_seconds)}</td>
                    <td className="px-4 py-3 text-[#FF5757]">{r.incorrect_attempts}</td>
                    <td className="px-4 py-3 text-amber-300">{r.hints_used}</td>
                    <td className="px-4 py-3 uppercase text-[#FF8239]">{r.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </PixelCard>
    </div>
  );
}
