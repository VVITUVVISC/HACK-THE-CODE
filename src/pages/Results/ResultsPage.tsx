import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Award,
  CheckCircle2,
  Clock,
  Code2,
  HelpCircle,
  Lock,
  ShieldX,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { DualOfficialLogos } from '../../components/common/OfficialLogos';
import { PixelButton } from '../../components/common/PixelButton';
import { PixelCard } from '../../components/common/PixelCard';
import { LazyShowcase3D } from '../../components/three/LazyShowcase3D';
import { useParticipant } from '../../context/ParticipantContext';
import { formatDurationSeconds } from '../../utils/formatters';

const DIGITAL_CONFETTI = Array.from({ length: 30 }).map((_, idx) => ({
  id: idx,
  left: `${(idx * 19 + 4) % 95}%`,
  color: ['#FF8239', '#FFAB69', '#FFF4EA', '#FF5817', '#FBBF24'][idx % 5],
  size: idx % 3 === 0 ? 9 : 6,
  delay: (idx % 8) * 0.16,
  duration: 3 + (idx % 4) * 0.5,
  drift: (idx % 2 === 0 ? 1 : -1) * (16 + (idx % 4) * 9),
}));

const LANG_NAMES: Record<string, string> = {
  c: 'C Programming',
  java: 'Java',
  python: 'Python',
};

export function ResultsPage() {
  const { state, loading, refreshState, logoutParticipant } = useParticipant();
  const navigate = useNavigate();
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    void refreshState();
  }, [refreshState]);

  useEffect(() => {
    if (loading) return;
    if (!state?.participant) {
      navigate('/register', { replace: true });
      return;
    }
    if (state.attempt?.status === 'in_progress') {
      navigate(`/hunt/round-${state.attempt.current_round}`, { replace: true });
      return;
    }
    if (state.attempt?.status === 'completed') {
      navigate('/hunt/congratulations', { replace: true });
    }
  }, [loading, state, navigate]);

  const targetScore = state?.attempt?.total_score ?? 0;

  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const duration = 850;
    const step = (now: number) => {
      const ratio = Math.min(1, (now - start) / duration);
      setDisplayScore(Math.round(ratio * targetScore));
      if (ratio < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [targetScore]);

  if (loading || !state?.attempt) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center font-display text-xs text-[#FFAB69]">
        LOADING RESULTS...
      </div>
    );
  }

  const { attempt, participant, rank, results_published } = state;
  const isWinner = attempt.status === 'completed';
  const isEliminated = attempt.status === 'eliminated';
  const isExpired = attempt.status === 'time_expired';
  const isDisqualified = attempt.status === 'disqualified' || participant.is_disqualified;
  const elapsedSeconds = attempt.elapsed_time_at_finish ?? attempt.time_taken_seconds;
  const languageLabel = LANG_NAMES[attempt.selected_language ?? participant.preferred_language ?? 'python'] ?? 'Python';

  return (
    <div className="relative min-h-[calc(100vh-8rem)] overflow-hidden py-10">
      {/* Orange & Gold Digital Confetti on Victory Only */}
      {isWinner && (
        <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
          {DIGITAL_CONFETTI.map((p) => (
            <motion.div
              key={p.id}
              initial={{ y: -20, x: 0, opacity: 1, rotate: 0 }}
              animate={{
                y: ['0vh', '105vh'],
                x: [0, p.drift, -p.drift * 0.5],
                opacity: [1, 1, 0],
                rotate: [0, 220, 420],
              }}
              transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
              style={{
                position: 'absolute',
                left: p.left,
                top: 0,
                width: p.size,
                height: p.size,
                borderRadius: p.id % 2 ? '2px' : '999px',
                backgroundColor: p.color,
              }}
            />
          ))}
        </div>
      )}

      <div className="relative z-30 mx-auto max-w-4xl px-4 sm:px-6">
        <PixelCard glow="orange" className="space-y-8 p-6 text-center sm:p-10">
          {/* Official Screenshot-Ready Header */}
          <div className="flex flex-col items-center gap-3 border-b border-[rgba(255,130,57,0.2)] pb-6">
            <DualOfficialLogos vviscClass="h-12 sm:h-14" vvitClass="h-10 sm:h-12" separator="times" />
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.25em] text-[#FFAB69]">
              VVISC × VVIT UNIVERSITY
            </p>
            <div>
              <p className="font-display text-sm font-black tracking-widest text-[#FFF4EA]">HACK THE CODE</p>
              <p className="text-xs text-[#C8BDB5]">Digital Treasure Hunt</p>
            </div>
          </div>

          {isWinner ? (
            <>
              <div className="h-[290px] w-full sm:h-[340px]">
                <LazyShowcase3D variant="victory-chest" />
              </div>

              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-400/10 px-3.5 py-1 font-mono text-xs font-bold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>ALL 3 ROUNDS COMPLETED</span>
                </div>

                <h1 className="font-display text-3xl font-black uppercase tracking-tight text-[#FFF4EA] sm:text-5xl">
                  <span className="text-gradient-orange">TREASURE UNLOCKED</span>
                </h1>
                <p className="font-display text-sm font-bold tracking-widest text-[#FFAB69]">
                  CONGRATULATIONS! YOU HAVE HACKED THE CODE!
                </p>
                <p className="mx-auto max-w-lg text-sm text-[#C8BDB5] sm:text-base">
                  You collected both clues, defeated the bugs, and unlocked the hidden treasure.
                </p>
              </div>
            </>
          ) : isEliminated ? (
            <div className="space-y-4 py-4">
              {/* Red-Orange Locked Vault Icon Animation (respects reduced motion via Framer Motion) */}
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35 }}
                className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-[#FF5757]/70 bg-gradient-to-br from-[#2B1212] to-[#140B09] shadow-[0_0_36px_rgba(255,87,87,0.3)]"
              >
                <motion.div
                  animate={{ rotate: [0, -6, 6, -3, 0] }}
                  transition={{ duration: 0.6, delay: 0.15 }}
                >
                  <Lock className="h-11 w-11 text-[#FF5757]" />
                </motion.div>
              </motion.div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF5757]/50 bg-[#FF5757]/12 px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#FF5757]">
                <XCircle className="h-3.5 w-3.5" />
                <span>SINGLE-ATTEMPT RULE TRIGGERED</span>
              </span>

              <h1 className="font-display text-3xl font-black uppercase text-[#FF5757] sm:text-4xl">
                HUNT OVER — ELIMINATED
              </h1>
              <p className="mx-auto max-w-md text-sm leading-relaxed text-[#C8BDB5] sm:text-base">
                Your answer in Round {attempt.eliminated_round ?? attempt.current_round} was incorrect.
                Your hunt has ended.
              </p>
            </div>
          ) : isDisqualified ? (
            <div className="space-y-3 py-4">
              <ShieldX className="mx-auto h-14 w-14 text-[#FF5757]" />
              <h1 className="font-display text-2xl font-black uppercase text-[#FF5757]">
                ATTEMPT DISQUALIFIED
              </h1>
              <p className="text-sm text-[#C8BDB5]">
                This attempt was flagged by the event organizers. Contact the VVISC desk for assistance.
              </p>
            </div>
          ) : (
            <div className="space-y-3 py-4">
              <Clock className="mx-auto h-14 w-14 text-amber-400" />
              <h1 className="font-display text-3xl font-black uppercase text-amber-300 sm:text-4xl">
                {isExpired ? "TIME'S UP" : 'CHALLENGE CONCLUDED'}
              </h1>
              <p className="mx-auto max-w-md text-sm text-[#C8BDB5]">
                Your countdown timer expired before completing all three rounds. Your saved progress
                and earned score have been securely recorded.
              </p>
            </div>
          )}

          {/* Frozen / Final Score Counter */}
          {!isEliminated && (
            <div className="mx-auto max-w-xs rounded-2xl border border-[#FF8239]/55 bg-[#09090A] p-5 shadow-[0_0_24px_rgba(255,130,57,0.18)]">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#FFAB69]">
                FINAL SCORE
              </p>
              <p className="text-gradient-orange mt-1 font-display text-5xl font-black">{displayScore}</p>
              <p className="mt-1 font-mono text-xs text-[#C8BDB5]">POINTS</p>
            </div>
          )}

          {/* Summary Grid */}
          <div className="grid grid-cols-2 gap-3 text-left sm:grid-cols-3">
            {[
              { icon: Sparkles, label: 'Participant ID', value: participant.participant_code },
              { icon: Code2, label: 'Language', value: languageLabel },
              { icon: CheckCircle2, label: 'Rounds Completed', value: `${attempt.completed_rounds} / 3` },
              {
                icon: Clock,
                label: 'Elapsed Time',
                value: elapsedSeconds !== null && elapsedSeconds !== undefined ? formatDurationSeconds(elapsedSeconds) : '—',
              },
              isEliminated
                ? {
                    icon: XCircle,
                    label: 'Elimination Round',
                    value: `Round ${attempt.eliminated_round ?? attempt.current_round}`,
                  }
                : { icon: HelpCircle, label: 'Hints Used', value: String(attempt.hints_used_count) },
              { icon: Award, label: 'Roll Number', value: participant.roll_number },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-[rgba(255,130,57,0.22)] bg-[#100D0B] p-3.5"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-[#FFAB69]">
                  <stat.icon className="h-3.5 w-3.5 text-[#FF8239]" />
                  <span>{stat.label}</span>
                </div>
                <p className="mt-1 font-mono text-sm font-bold text-[#FFF4EA]">{stat.value}</p>
              </div>
            ))}
          </div>

          {!isEliminated && results_published && rank !== null && rank !== undefined && (
            <div className="rounded-xl border border-[#FF8239]/60 bg-[#FF8239]/12 px-4 py-3 font-mono text-sm text-[#FFAB69]">
              OFFICIAL PUBLISHED RANK: <span className="font-bold text-[#FFF4EA]">#{rank}</span>
            </div>
          )}

          {/* Actions: Eliminated sees ONLY Back to Home (Section 10A); others also see View Leaderboard */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            {!isEliminated && !isDisqualified && (
              <Link to="/leaderboard">
                <PixelButton variant="primary" size="lg">
                  <Trophy className="h-4 w-4" />
                  <span>View Leaderboard</span>
                </PixelButton>
              </Link>
            )}
            <Link to="/">
              <PixelButton variant={isEliminated ? 'primary' : 'secondary'} size="lg">
                Back to Home
              </PixelButton>
            </Link>
          </div>

          <div className="pt-1 text-center">
            <button
              type="button"
              onClick={() => {
                logoutParticipant();
                navigate('/register', { replace: true });
              }}
              className="font-mono text-xs text-[#C8BDB5]/75 underline underline-offset-4 transition-colors hover:text-[#FFAB69]"
            >
              Switch participant session (shared lab terminal)
            </button>
          </div>
        </PixelCard>
      </div>
    </div>
  );
}
