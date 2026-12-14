import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  Award,
  CheckCircle2,
  Clock,
  Hourglass,
  RefreshCw,
  TimerOff,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import { PixelCard } from '../../components/common/PixelCard';
import { apiClient } from '../../services/apiClient';
import { formatDateTimeIST, formatDurationSeconds } from '../../utils/formatters';

interface DashboardPayload {
  event: Record<string, unknown>;
  settings: Record<string, unknown>;
  participants: Array<Record<string, unknown>>;
  attempts: Array<Record<string, unknown>>;
  results: Array<Record<string, unknown>>;
  logs: Array<Record<string, unknown>>;
  pending_reviews?: Array<Record<string, unknown>>;
}

export function AdminDashboardPage() {
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await apiClient.adminAction<DashboardPayload>('get_dashboard');
      setData(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const id = window.setInterval(() => void load(), 10000);
    return () => window.clearInterval(id);
  }, [load]);

  const stats = useMemo(() => {
    const participants = data?.participants ?? [];
    const attempts = data?.attempts ?? [];
    const results = data?.results ?? [];

    const active = attempts.filter((a) => a.status === 'in_progress').length;
    const waiting = Math.max(0, participants.length - attempts.length);
    const r1 = attempts.filter((a) => Number(a.completed_rounds ?? 0) >= 1).length;
    const r2 = attempts.filter((a) => Number(a.completed_rounds ?? 0) >= 2).length;
    const r3 = attempts.filter((a) => Number(a.completed_rounds ?? 0) >= 3).length;
    const finishers = attempts.filter((a) => a.status === 'completed');
    const eliminated = attempts.filter((a) => a.status === 'eliminated');
    const expired = attempts.filter((a) => a.status === 'time_expired').length;
    const pendingReviews = data?.pending_reviews?.length ?? 0;

    const langCounts = { c: 0, java: 0, python: 0, unselected: 0 };
    for (const p of participants) {
      const a = attempts.find((att) => att.participant_id === p.id);
      const lang = String(a?.selected_language ?? p.preferred_language ?? '');
      if (lang === 'c' || lang === 'java' || lang === 'python') langCounts[lang]++;
      else langCounts.unselected++;
    }

    const scores = results
      .filter((r) => r.completion_status !== 'eliminated' && r.completion_status !== 'disqualified')
      .map((r) => Number(r.total_score ?? 0));
    const highestScore = scores.length ? Math.max(...scores) : 0;
    const avgScore = scores.length ? Math.round(scores.reduce((s, x) => s + x, 0) / scores.length) : 0;
    const avgTime = finishers.length
      ? Math.round(finishers.reduce((s, a) => s + Number(a.time_taken_seconds ?? 0), 0) / finishers.length)
      : 0;

    return {
      totalRegistered: participants.length,
      active,
      waiting,
      r1,
      r2,
      r3,
      finishers: finishers.length,
      eliminated: eliminated.length,
      eliminatedR1: eliminated.filter((e) => Number(e.eliminated_round) === 1).length,
      eliminatedR2: eliminated.filter((e) => Number(e.eliminated_round) === 2).length,
      eliminatedR3: eliminated.filter((e) => Number(e.eliminated_round) === 3).length,
      expired,
      pendingReviews,
      langCounts,
      highestScore,
      avgScore,
      avgTime,
    };
  }, [data]);

  const yearBreakdown = useMemo(() => {
    const counts: Record<string, number> = {
      '1st Year': 0,
      '2nd Year': 0,
      '3rd Year': 0,
      '4th Year': 0,
    };
    for (const p of data?.participants ?? []) {
      const y = String(p.year_of_study ?? '');
      if (y in counts) counts[y]++;
    }
    return Object.entries(counts);
  }, [data]);

  const scoreDistribution = useMemo(() => {
    const buckets = [
      { label: '0-25', count: 0 },
      { label: '26-50', count: 0 },
      { label: '51-75', count: 0 },
      { label: '76-100', count: 0 },
    ];
    for (const r of data?.results ?? []) {
      const s = Number(r.total_score ?? 0);
      if (s <= 25) buckets[0].count++;
      else if (s <= 50) buckets[1].count++;
      else if (s <= 75) buckets[2].count++;
      else buckets[3].count++;
    }
    return buckets;
  }, [data]);

  const registrationActivity = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of data?.participants ?? []) {
      const { time } = formatDateTimeIST(String(p.registered_at ?? ''));
      const hourBucket = time.slice(0, 2) + ':00';
      map.set(hourBucket, (map.get(hourBucket) ?? 0) + 1);
    }
    const entries = Array.from(map.entries()).slice(-6);
    return entries.length ? entries : [['No data', 0]];
  }, [data]);

  if (loading) {
    return <div className="py-12 text-center font-display text-xs text-[#FFAB69]">LOADING ANALYTICS...</div>;
  }

  const statCards = [
    { label: 'Total Registered', value: stats.totalRegistered, icon: Users, color: '#FF8239' },
    { label: 'Active Hunts', value: stats.active, icon: Activity, color: '#4ADE80' },
    { label: 'Successful Finishers', value: stats.finishers, icon: Trophy, color: '#FBBF24' },
    { label: 'Eliminated Players', value: stats.eliminated, icon: TimerOff, color: '#FF5757' },
    { label: 'C / Java / Python', value: `${stats.langCounts.c} / ${stats.langCounts.java} / ${stats.langCounts.python}`, icon: Award, color: '#FFAB69' },
    { label: 'Unselected Lang', value: stats.langCounts.unselected, icon: Hourglass, color: '#C8BDB5' },
    { label: 'Time Expired', value: stats.expired, icon: TimerOff, color: '#F59E0B' },
    { label: 'Pending Review', value: stats.pendingReviews, icon: RefreshCw, color: '#FF8239' },
    { label: 'Round 1 / 2 / 3 Pass', value: `${stats.r1} / ${stats.r2} / ${stats.r3}`, icon: CheckCircle2, color: '#4ADE80' },
    { label: 'Elim. R1 / R2 / R3', value: `${stats.eliminatedR1} / ${stats.eliminatedR2} / ${stats.eliminatedR3}`, icon: TrendingUp, color: '#FF5757' },
    { label: 'Highest Eligible Score', value: stats.highestScore, icon: Award, color: '#FF8239' },
    { label: 'Avg Finish Time', value: formatDurationSeconds(stats.avgTime), icon: Clock, color: '#FF9959' },
  ];

  const totalBase = Math.max(1, stats.totalRegistered);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-bold uppercase text-[#FFF4EA]">
            {activeTab === 'live' ? 'LIVE COMPETITION MONITOR' : 'COMPETITION DASHBOARD'}
          </h1>
          <p className="mt-1 text-xs text-[#C8BDB5]">
            Real-time overview of registrations, round progression, and scoring analytics.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(255,130,57,0.3)] bg-[#191512] px-3.5 py-1.5 font-mono text-xs text-[#C8BDB5] transition-colors hover:border-[#FF8239] hover:text-[#FFAB69]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* 11 Animated Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, idx) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.03 }}
          >
            <PixelCard className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#C8BDB5]">
                  {card.label}
                </span>
                <card.icon className="h-4 w-4 drop-shadow-[0_0_8px_rgba(255,130,57,0.45)]" style={{ color: card.color }} />
              </div>
              <p className="mt-2 font-display text-2xl font-black text-[#FFF4EA]">{card.value}</p>
            </PixelCard>
          </motion.div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <PixelCard className="space-y-4 p-5">
          <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#FFAB69]">
            PARTICIPANTS BY YEAR OF STUDY
          </h2>
          <div className="space-y-3">
            {yearBreakdown.map(([year, count]) => {
              const pct = Math.round((count / totalBase) * 100);
              return (
                <div key={year} className="space-y-1">
                  <div className="flex justify-between font-mono text-xs text-[#C8BDB5]">
                    <span>{year}</span>
                    <span>{count} ({pct}%)</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-[#09090A]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#FF5817] to-[#FFAB69]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </PixelCard>

        <PixelCard className="space-y-4 p-5">
          <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#FF8239]">
            ROUND COMPLETION PERCENTAGES
          </h2>
          <div className="space-y-3">
            {[
              { label: 'Round 1 (Map)', val: stats.r1, color: '#FFAB69' },
              { label: 'Round 2 (Secret Key)', val: stats.r2, color: '#FF8239' },
              { label: 'Round 3 (Vault Solved)', val: stats.r3, color: '#4ADE80' },
            ].map((item) => {
              const pct = Math.round((item.val / totalBase) * 100);
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between font-mono text-xs text-[#C8BDB5]">
                    <span>{item.label}</span>
                    <span>{item.val} ({pct}%)</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-[#09090A]">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: item.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </PixelCard>

        <PixelCard className="space-y-4 p-5">
          <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#FFAB69]">
            PARTICIPANT SCORE DISTRIBUTION
          </h2>
          <div className="flex h-36 items-end justify-around gap-3 border-b border-[rgba(255,130,57,0.2)] pb-2 pt-4">
            {scoreDistribution.map((b) => {
              const maxBucket = Math.max(1, ...scoreDistribution.map((x) => x.count));
              const hPct = Math.round((b.count / maxBucket) * 100);
              return (
                <div key={b.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                  <span className="font-mono text-xs text-[#FFAB69]">{b.count}</span>
                  <div
                    className="w-full max-w-[48px] rounded-t-lg bg-gradient-to-t from-[#FF5817] to-[#FFAB69]"
                    style={{ height: `${Math.max(4, hPct)}%` }}
                  />
                  <span className="font-mono text-[11px] text-[#C8BDB5]">{b.label}</span>
                </div>
              );
            })}
          </div>
        </PixelCard>

        <PixelCard className="space-y-4 p-5">
          <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#FF8239]">
            ACTIVE PROGRESS &amp; REGISTRATION PULSE
          </h2>
          <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
            <div className="rounded-xl border border-[rgba(255,130,57,0.22)] bg-[#09090A] p-3">
              <p className="font-bold text-emerald-400">{stats.active}</p>
              <p className="mt-1 text-[10px] text-[#C8BDB5]">IN PROGRESS</p>
            </div>
            <div className="rounded-xl border border-[rgba(255,130,57,0.22)] bg-[#09090A] p-3">
              <p className="font-bold text-[#FFAB69]">{stats.finishers}</p>
              <p className="mt-1 text-[10px] text-[#C8BDB5]">FINISHED</p>
            </div>
            <div className="rounded-xl border border-[rgba(255,130,57,0.22)] bg-[#09090A] p-3">
              <p className="font-bold text-[#FF5757]">{stats.expired}</p>
              <p className="mt-1 text-[10px] text-[#C8BDB5]">EXPIRED</p>
            </div>
          </div>
          <div className="space-y-1.5 border-t border-[rgba(255,130,57,0.2)] pt-3">
            <p className="font-mono text-[11px] text-[#C8BDB5]">Registration Activity (IST)</p>
            <div className="flex flex-wrap gap-2">
              {registrationActivity.map(([slot, cnt]) => (
                <span key={slot} className="rounded-lg border border-[rgba(255,130,57,0.22)] bg-[#09090A] px-2.5 py-1 font-mono text-xs text-[#FFF4EA]">
                  {slot}: <strong className="text-[#FF8239]">{cnt}</strong>
                </span>
              ))}
            </div>
          </div>
        </PixelCard>
      </div>

      {/* Recent Organizer Activity Logs */}
      <PixelCard className="space-y-3 p-5">
        <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#FFF4EA]">
          RECENT ORGANIZER ACTIVITY
        </h2>
        {(data?.logs ?? []).length === 0 ? (
          <p className="font-mono text-xs text-[#C8BDB5]">No organizer actions logged yet.</p>
        ) : (
          <div className="space-y-2">
            {(data?.logs ?? []).slice(0, 8).map((log) => {
              const { date, time } = formatDateTimeIST(String(log.created_at ?? ''));
              return (
                <div
                  key={String(log.id)}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[rgba(255,130,57,0.2)] bg-[#09090A] px-3.5 py-2 font-mono text-xs"
                >
                  <span className="text-[#FFAB69]">{String(log.action)}</span>
                  <span className="text-[#C8BDB5]">
                    {date} {time}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </PixelCard>
    </div>
  );
}
