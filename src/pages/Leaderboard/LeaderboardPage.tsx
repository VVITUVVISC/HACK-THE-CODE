import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Clock, EyeOff, Medal, RefreshCw, Snowflake, Trophy } from 'lucide-react';
import { PixelCard } from '../../components/common/PixelCard';
import { isLocalBackendMode, supabase } from '../../lib/supabaseClient';
import { apiClient } from '../../services/apiClient';
import type { LeaderboardEntry } from '../../types';
import { formatDurationSeconds } from '../../utils/formatters';

export function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [visible, setVisible] = useState(true);
  const [frozen, setFrozen] = useState(false);
  const [published, setPublished] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadLeaderboard = useCallback(async () => {
    try {
      const data = await apiClient.fetchLeaderboard();
      setVisible(data.visible);
      setFrozen(data.frozen);
      setPublished(data.results_published);
      setEntries(data.entries);
    } catch {
      // keep previous state on transient network error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLeaderboard();
    const interval = window.setInterval(() => {
      void loadLeaderboard();
    }, 10000);

    let channel: ReturnType<NonNullable<typeof supabase>['channel']> | null = null;
    if (!isLocalBackendMode && supabase) {
      channel = supabase
        .channel('leaderboard-live')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'results' }, () => {
          void loadLeaderboard();
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'event_settings' }, () => {
          void loadLeaderboard();
        })
        .subscribe();
    }

    return () => {
      window.clearInterval(interval);
      if (channel && supabase) void supabase.removeChannel(channel);
    };
  }, [loadLeaderboard]);

  const topThree = entries.slice(0, 3);

  return (
    <div className="min-h-screen py-12">
      <div className="mx-auto max-w-5xl space-y-8 px-4 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#FF8239]">
              LIVE STANDINGS
            </span>
            <h1 className="mt-1 font-display text-3xl font-black uppercase text-[#FFF4EA] sm:text-4xl">
              Arena <span className="text-gradient-orange">Leaderboard</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {frozen && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-amber-400/10 px-3 py-1 font-mono text-xs text-amber-300">
                <Snowflake className="h-3.5 w-3.5" />
                <span>FROZEN</span>
              </span>
            )}
            {published && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-emerald-400/10 px-3 py-1 font-mono text-xs text-emerald-300">
                <Award className="h-3.5 w-3.5" />
                <span>FINAL RESULTS PUBLISHED</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => void loadLeaderboard()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(255,130,57,0.3)] bg-[#191512] px-3.5 py-1.5 font-mono text-xs text-[#C8BDB5] transition-colors hover:border-[#FF8239] hover:text-[#FFAB69]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center font-display text-xs text-[#FFAB69]">LOADING STANDINGS...</div>
        ) : !visible ? (
          <PixelCard glow="orange" className="flex flex-col items-center gap-4 py-14 text-center">
            <EyeOff className="h-12 w-12 text-[#FF8239]" />
            <h2 className="font-display text-base font-bold text-[#FFF4EA] sm:text-lg">
              Results will be revealed by the event organizers.
            </h2>
            <p className="max-w-md text-sm text-[#C8BDB5]">
              Standings are currently hidden while the competition is in progress or under organizer review.
            </p>
          </PixelCard>
        ) : entries.length === 0 ? (
          <PixelCard className="py-14 text-center">
            <Trophy className="mx-auto h-10 w-10 text-[#FF8239]/50" />
            <p className="mt-3 font-display text-xs font-bold text-[#FFF4EA]">NO COMPLETED SUBMISSIONS YET</p>
            <p className="mt-1 text-sm text-[#C8BDB5]">
              Be the first explorer to crack all three rounds and claim #1 on the podium!
            </p>
          </PixelCard>
        ) : (
          <>
            {/* Top 3 Podium */}
            <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-3">
              {[topThree[1], topThree[0], topThree[2]].map((entry, slotIdx) => {
                if (!entry) return <div key={slotIdx} className="hidden md:block" />;
                const isFirst = entry.rank === 1;
                const isSecond = entry.rank === 2;
                const medalColor = isFirst
                  ? 'border-[#FF8239] text-[#FFAB69] shadow-[0_0_30px_rgba(255,130,57,0.28)]'
                  : isSecond
                    ? 'border-[#FFF4EA]/45 text-[#FFF4EA]'
                    : 'border-[#9D512F] text-[#FF9959]';
                const Icon = isFirst ? Trophy : Medal;

                return (
                  <motion.div
                    key={entry.anonymous_id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`${isFirst ? 'md:order-2 md:-translate-y-3' : isSecond ? 'md:order-1' : 'md:order-3'}`}
                  >
                    <PixelCard className={`border text-center ${medalColor}`}>
                      <Icon className="mx-auto h-10 w-10" />
                      <p className="mt-2 font-display text-xs font-bold">RANK #{entry.rank}</p>
                      <p className="mt-2 font-mono text-base font-bold text-[#FFF4EA]">
                        {entry.anonymous_id}
                      </p>
                      {entry.selected_language && (
                        <span className="mt-1 inline-block rounded-md border border-[#FF8239]/40 bg-[#FF8239]/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#FFAB69]">
                          {entry.selected_language}
                        </span>
                      )}
                      <p className="text-gradient-orange mt-3 font-display text-3xl font-black">
                        {entry.total_score} PTS
                      </p>
                      <div className="mt-3 flex items-center justify-center gap-3 font-mono text-xs text-[#C8BDB5]">
                        <span>{entry.completed_rounds}/3 Rounds</span>
                        <span>&bull;</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-[#FF8239]" />
                          {formatDurationSeconds(entry.time_taken_seconds)}
                        </span>
                      </div>
                    </PixelCard>
                  </motion.div>
                );
              })}
            </div>

            {/* Full Standings Table */}
            <PixelCard className="overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[rgba(255,130,57,0.25)] bg-[#100D0B] font-mono text-xs uppercase text-[#FFAB69]">
                    <tr>
                      <th className="px-5 py-3.5">Rank</th>
                      <th className="px-5 py-3.5">Participant ID</th>
                      <th className="px-5 py-3.5">Language</th>
                      <th className="px-5 py-3.5">Score</th>
                      <th className="px-5 py-3.5">Completed Rounds</th>
                      <th className="px-5 py-3.5">Time Taken</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(255,130,57,0.14)] font-mono">
                    {entries.map((row) => (
                      <tr key={row.anonymous_id} className="transition-colors hover:bg-[#241C17]/60">
                        <td className="px-5 py-3.5 font-bold text-[#FF8239]">#{row.rank}</td>
                        <td className="px-5 py-3.5 text-[#FFF4EA]">{row.anonymous_id}</td>
                        <td className="px-5 py-3.5 font-bold uppercase text-[#FFAB69]">
                          {row.selected_language ?? '—'}
                        </td>
                        <td className="px-5 py-3.5 font-bold text-[#FFAB69]">{row.total_score}</td>
                        <td className="px-5 py-3.5 text-[#C8BDB5]">{row.completed_rounds} / 3</td>
                        <td className="px-5 py-3.5 text-[#C8BDB5]">
                          {formatDurationSeconds(row.time_taken_seconds)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </PixelCard>
          </>
        )}
      </div>
    </div>
  );
}
