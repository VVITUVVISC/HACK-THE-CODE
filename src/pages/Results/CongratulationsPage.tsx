import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Award,
  CheckCircle2,
  Clock,
  Code2,
  Download,
  FastForward,
  HelpCircle,
  Home,
  KeyRound,
  ShieldCheck,
  Sparkles,
  Trophy,
  Unlock,
} from 'lucide-react';
import { DualOfficialLogos } from '../../components/common/OfficialLogos';
import { PixelButton } from '../../components/common/PixelButton';
import { PixelCard } from '../../components/common/PixelCard';
import { GlobalArenaBackground } from '../../components/three/GlobalArenaBackground';
import { LazyShowcase3D } from '../../components/three/LazyShowcase3D';
import { useEvent } from '../../context/EventContext';
import { useParticipant } from '../../context/ParticipantContext';
import { formatDurationSeconds } from '../../utils/formatters';
import { downloadResultCardPng } from '../../utils/resultCardPng';

const CONFETTI_PIECES = Array.from({ length: 34 }).map((_, idx) => ({
  id: idx,
  left: `${(idx * 17 + 3) % 96}%`,
  color: ['#FF8239', '#FFAB69', '#FBBF24', '#FF5817', '#FFF4EA'][idx % 5],
  size: idx % 3 === 0 ? 10 : 6,
  delay: (idx % 9) * 0.14,
  duration: 3.1 + (idx % 4) * 0.45,
  drift: (idx % 2 === 0 ? 1 : -1) * (18 + (idx % 5) * 8),
}));

const FLOATING_SYMBOLS = ['</>', '{}', '01', '++', '%', '#'];

const OUTWARD_BUGS = [
  { id: 1, xStart: 0, yStart: 0, xEnd: -170, yEnd: -75, delay: 1.6 },
  { id: 2, xStart: 0, yStart: 0, xEnd: 175, yEnd: -68, delay: 1.75 },
  { id: 3, xStart: 0, yStart: 0, xEnd: -150, yEnd: 85, delay: 1.9 },
  { id: 4, xStart: 0, yStart: 0, xEnd: 165, yEnd: 80, delay: 2.05 },
];

const LANG_LABELS: Record<string, string> = {
  c: 'C',
  java: 'Java',
  python: 'Python',
};

function OutwardBugBot({
  xEnd,
  yEnd,
  delay,
  reduced,
}: {
  xEnd: number;
  yEnd: number;
  delay: number;
  reduced: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 0, y: 0, scale: 0.5 }}
      animate={
        reduced
          ? { opacity: 0.75, x: xEnd, y: yEnd, scale: 0.9 }
          : {
              opacity: [0, 0.95, 0.85],
              x: [0, xEnd * 0.7, xEnd],
              y: [0, yEnd - 18, yEnd],
              scale: [0.5, 1, 0.85],
            }
      }
      transition={{ duration: 2.1, delay, ease: 'easeOut' }}
      className="pointer-events-none absolute left-1/2 top-1/2 -ml-3 -mt-3 hidden sm:block"
      aria-hidden="true"
    >
      <div className="flex h-6 w-6 items-center justify-center rounded-full border border-[#FF8239]/70 bg-[#191512] shadow-[0_0_12px_rgba(255,130,57,0.5)]">
        <div className="flex gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[#FFAB69]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#FFAB69]" />
        </div>
      </div>
    </motion.div>
  );
}

export function CongratulationsPage() {
  const { settings } = useEvent();
  const { state, loading, refreshState, logoutParticipant } = useParticipant();
  const navigate = useNavigate();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [stage, setStage] = useState<number>(prefersReducedMotion ? 4 : 0);
  const [displayScore, setDisplayScore] = useState(0);
  const [downloadingPng, setDownloadingPng] = useState(false);
  const [downloadNote, setDownloadNote] = useState<string | null>(null);

  useEffect(() => {
    void refreshState();
  }, [refreshState]);

  useEffect(() => {
    if (loading) return;
    if (!state?.participant) {
      navigate('/register', { replace: true });
      return;
    }
    if (!state.attempt || state.attempt.status === 'not_started') {
      navigate('/instructions', { replace: true });
      return;
    }
    if (state.attempt.status === 'in_progress') {
      navigate(`/hunt/round-${state.attempt.current_round}`, { replace: true });
      return;
    }
    if (state.attempt.status !== 'completed') {
      navigate('/result', { replace: true });
    }
  }, [loading, state, navigate]);

  // 5-stage timed cinematic animation sequence (0.0 -> 0.5 -> 1.5 -> 2.5 -> 3.5+)
  useEffect(() => {
    if (prefersReducedMotion) {
      setStage(4);
      return;
    }
    setStage(0);
    const t1 = window.setTimeout(() => setStage(1), 500);
    const t2 = window.setTimeout(() => setStage(2), 1500);
    const t3 = window.setTimeout(() => setStage(3), 2500);
    const t4 = window.setTimeout(() => setStage(4), 3500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [prefersReducedMotion]);

  const targetScore = state?.attempt?.total_score ?? 0;

  useEffect(() => {
    if (stage < 4) return;
    if (prefersReducedMotion) {
      setDisplayScore(targetScore);
      return;
    }
    let rafId = 0;
    const start = performance.now();
    const duration = 900;
    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / duration);
      setDisplayScore(Math.round(ratio * targetScore));
      if (ratio < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [stage, targetScore, prefersReducedMotion]);

  const achievementCards = useMemo(() => {
    const r1Pts =
      state?.rounds?.find((r) => r.round_number === 1)?.points_awarded ?? settings?.round1_points ?? 20;
    const r2Pts =
      state?.rounds?.find((r) => r.round_number === 2)?.points_awarded ?? settings?.round2_points ?? 30;
    const r3Pts =
      state?.rounds?.find((r) => r.round_number === 3)?.points_awarded ?? settings?.round3_points ?? 50;
    return [
      { round: 'ROUND 01', title: 'Clue Discovered', points: r1Pts, icon: KeyRound },
      { round: 'ROUND 02', title: 'Concept Unlocked', points: r2Pts, icon: Unlock },
      { round: 'ROUND 03', title: 'Final Bug Fixed', points: r3Pts, icon: Trophy },
    ];
  }, [state?.rounds, settings]);

  if (loading || !state?.attempt || state.attempt.status !== 'completed') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090A] font-display text-xs text-[#FFAB69]">
        VERIFYING VAULT UNLOCK CERTIFICATE...
      </div>
    );
  }

  const { attempt, participant, rank, results_published, treasure_word } = state;
  const maxScore =
    (settings?.round1_points ?? 20) + (settings?.round2_points ?? 30) + (settings?.round3_points ?? 50);
  const fullName = participant.full_name?.trim() || participant.roll_number;
  const languageLabel =
    LANG_LABELS[attempt.selected_language ?? participant.preferred_language ?? 'python'] ?? 'Python';
  const elapsedSeconds = attempt.elapsed_time_at_finish ?? attempt.time_taken_seconds ?? 0;
  const timeFormatted = formatDurationSeconds(elapsedSeconds);
  const resolvedTreasureWord = treasure_word || 'UNLOCKED';

  const handleDownloadCard = async () => {
    setDownloadingPng(true);
    setDownloadNote(null);
    try {
      await downloadResultCardPng({
        fullName,
        participantCode: participant.participant_code,
        rollNumber: participant.roll_number,
        language: languageLabel,
        score: attempt.total_score,
        maxScore,
        roundsCompleted: attempt.completed_rounds,
        timeTakenFormatted: timeFormatted,
        hintsUsed: attempt.hints_used_count,
        treasureWord: resolvedTreasureWord,
        status: 'COMPLETED',
      });
      setDownloadNote('PNG Result Card downloaded!');
    } catch {
      setDownloadNote('Unable to export PNG right now. You may take a screenshot of this screen.');
    } finally {
      setDownloadingPng(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#09090A] text-[#FFF4EA]">
      {/* Stage 0: Dark background + particles */}
      <GlobalArenaBackground variant="results" />

      {/* Animated digital confetti after stage 3 */}
      {!prefersReducedMotion && stage >= 3 && (
        <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden="true">
          {CONFETTI_PIECES.map((c) => (
            <motion.span
              key={c.id}
              initial={{ y: -20, x: 0, opacity: 0, rotate: 0 }}
              animate={{
                y: ['0vh', '105vh'],
                x: [0, c.drift, -c.drift * 0.5, c.drift],
                opacity: [0, 1, 1, 0],
                rotate: [0, 180, 360],
              }}
              transition={{
                duration: c.duration,
                delay: c.delay,
                repeat: Infinity,
                ease: 'linear',
              }}
              style={{
                left: c.left,
                width: c.size,
                height: c.size,
                backgroundColor: c.color,
                boxShadow: `0 0 10px ${c.color}`,
              }}
              className="absolute top-0 rounded-sm"
            />
          ))}
        </div>
      )}

      {/* Subtle Floating Symbols */}
      {!prefersReducedMotion && (
        <div className="pointer-events-none fixed inset-0 z-10 hidden overflow-hidden md:block" aria-hidden="true">
          {FLOATING_SYMBOLS.map((sym, i) => (
            <motion.span
              key={sym}
              initial={{ opacity: 0 }}
              animate={{
                opacity: [0.18, 0.45, 0.18],
                y: [0, -18, 0],
              }}
              transition={{ duration: 4 + i * 0.5, repeat: Infinity }}
              style={{
                left: `${10 + i * 16}%`,
                top: `${16 + (i % 3) * 26}%`,
              }}
              className="absolute font-mono text-lg font-bold text-[#FF8239]"
            >
              {sym}
            </motion.span>
          ))}
        </div>
      )}

      {/* Top Skip Intro Button while intro plays */}
      {stage < 4 && (
        <div className="fixed right-4 top-4 z-50">
          <button
            type="button"
            onClick={() => setStage(4)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#FF8239]/55 bg-[#191512]/90 px-4 py-2 font-mono text-xs font-semibold text-[#FFAB69] backdrop-blur-md transition-colors hover:bg-[#FF8239] hover:text-[#09090A]"
          >
            <FastForward className="h-3.5 w-3.5" />
            <span>Skip Animation</span>
          </button>
        </div>
      )}

      <div className="relative z-20 mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        {/* Official Logos */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col items-center gap-2 text-center"
        >
          <DualOfficialLogos />
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#FFAB69]">
            HACK THE CODE &bull; DIGITAL TREASURE HUNT
          </p>
        </motion.div>

        {/* Stage 1 & 2: Digital Vault Unlocking + Trophy & Celebrating 3D Robot */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={stage >= 1 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.92 }}
          transition={{ duration: 0.55 }}
          className="relative mx-auto flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-[#FF8239]/55 bg-gradient-to-b from-[#191512]/95 via-[#100D0B]/95 to-[#09090A]/95 p-4 shadow-[0_0_64px_rgba(255,130,57,0.22)] backdrop-blur-xl sm:p-7"
        >
          {/* Rotating Energy Rings behind center showcase */}
          {!prefersReducedMotion && (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute h-52 w-52 rounded-full border border-dashed border-[#FF8239]/35 sm:h-64 sm:w-64"
              aria-hidden="true"
            />
          )}

          {/* Outward flying celebratory bug bots */}
          {OUTWARD_BUGS.map((bug) => (
            <OutwardBugBot
              key={bug.id}
              xEnd={bug.xEnd}
              yEnd={bug.yEnd}
              delay={bug.delay}
              reduced={prefersReducedMotion}
            />
          ))}

          {/* Stage 1: Vault Unlock Badge */}
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={stage >= 1 ? { opacity: 1, y: 0 } : { opacity: 0 }}
            className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#FFAB69]/60 bg-[#FF8239]/15 px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-widest text-[#FFAB69]"
          >
            <Unlock className="h-4 w-4 text-[#FF8239]" />
            <span>DIGITAL VAULT UNLOCKED</span>
          </motion.div>

          {/* Stage 2: 3D Robot + Golden Treasure Chest + Golden Trophy */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={stage >= 2 ? { opacity: 1, scale: 1 } : { opacity: 0.25, scale: 0.9 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="relative w-full max-w-md"
          >
            <LazyShowcase3D variant="victory-chest" className="h-[230px] w-full sm:h-[270px]" />
            <div className="pointer-events-none absolute right-2 top-2 rounded-2xl border border-amber-400/50 bg-[#09090A]/80 p-2.5 shadow-[0_0_24px_rgba(251,191,36,0.3)] backdrop-blur-md">
              <Trophy className="h-7 w-7 text-amber-400" />
            </div>
          </motion.div>

          {/* Stage 3: Congratulations Headlines */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={stage >= 3 ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.55 }}
            className="mt-2 space-y-2 text-center"
          >
            <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.25em] text-[#FF8239]">
              <Sparkles className="h-4 w-4" />
              <span>MISSION ACCOMPLISHED</span>
              <Sparkles className="h-4 w-4" />
            </div>

            <h1 className="w-full max-w-full break-words bg-gradient-to-r from-[#FFF4EA] via-[#FFAB69] to-[#FF8239] bg-clip-text font-display text-[22px] font-black leading-tight tracking-normal text-transparent sm:text-5xl sm:tracking-wide">
              CONGRATULATIONS!
            </h1>

            <p className="break-words font-display text-lg font-bold text-[#FFF4EA] sm:text-2xl">
              Congratulations, {fullName}!
            </p>

            <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#C8BDB5] sm:text-base">
              You have successfully cracked all three rounds, fixed the final bug and unlocked the treasure!
            </p>
          </motion.div>
        </motion.div>

        {/* Stage 4: Result Summary Card + 3 Achievement Cards + Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={stage >= 4 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6 }}
          className="space-y-6"
        >
          <PixelCard glow="orange" className="space-y-6 p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(255,130,57,0.22)] pb-4">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#FF8239]">
                  OFFICIAL RESULT SUMMARY
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[#FFF4EA] sm:text-2xl">
                  Treasure Successfully Unlocked
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {results_published && rank ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/60 bg-amber-400/15 px-3.5 py-1.5 font-mono text-xs font-bold text-amber-300">
                    <Award className="h-4 w-4" />
                    RANK #{rank}
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/60 bg-emerald-400/15 px-3.5 py-1.5 font-mono text-xs font-bold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  COMPLETED
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
              <div className="rounded-xl border border-[rgba(255,130,57,0.25)] bg-[#09090A] p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#C8BDB5]">Participant Name</p>
                <p className="mt-1 truncate font-display text-sm font-bold text-[#FFF4EA]">{fullName}</p>
              </div>
              <div className="rounded-xl border border-[rgba(255,130,57,0.25)] bg-[#09090A] p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#C8BDB5]">Participant ID</p>
                <p className="mt-1 font-mono text-sm font-bold text-[#FFAB69]">{participant.participant_code}</p>
              </div>
              <div className="rounded-xl border border-[rgba(255,130,57,0.25)] bg-[#09090A] p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#C8BDB5]">Roll Number</p>
                <p className="mt-1 font-mono text-sm font-bold text-[#FFF4EA]">{participant.roll_number}</p>
              </div>
              <div className="rounded-xl border border-[rgba(255,130,57,0.25)] bg-[#09090A] p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#C8BDB5]">
                  Programming Language
                </p>
                <p className="mt-1 flex items-center gap-1.5 font-display text-sm font-bold text-[#FF8239]">
                  <Code2 className="h-4 w-4" />
                  <span>{languageLabel}</span>
                </p>
              </div>
              <div className="rounded-xl border border-[#FF8239]/55 bg-[#FF8239]/10 p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#FFAB69]">Treasure Word</p>
                <p className="mt-1 font-mono text-base font-extrabold tracking-wider text-[#FFF4EA]">
                  {resolvedTreasureWord}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-5">
              <div className="rounded-xl border border-[#FF8239]/50 bg-[#191512] p-4 text-center">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#C8BDB5]">Final Score</p>
                <p className="mt-1 font-display text-2xl font-black text-[#FFAB69]">
                  {displayScore}
                  <span className="text-sm font-semibold text-[#C8BDB5]">/{maxScore}</span>
                </p>
              </div>
              <div className="rounded-xl border border-[rgba(255,130,57,0.28)] bg-[#191512] p-4 text-center">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#C8BDB5]">Rounds Completed</p>
                <p className="mt-1 font-display text-2xl font-black text-[#FFF4EA]">
                  {attempt.completed_rounds}/3
                </p>
              </div>
              <div className="rounded-xl border border-[rgba(255,130,57,0.28)] bg-[#191512] p-4 text-center">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#C8BDB5]">Time Taken</p>
                <p className="mt-1 flex items-center justify-center gap-1 font-mono text-xl font-bold text-[#FFF4EA]">
                  <Clock className="h-4 w-4 text-[#FF8239]" />
                  <span>{timeFormatted}</span>
                </p>
              </div>
              <div className="rounded-xl border border-[rgba(255,130,57,0.28)] bg-[#191512] p-4 text-center">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#C8BDB5]">Hints Used</p>
                <p className="mt-1 flex items-center justify-center gap-1 font-mono text-xl font-bold text-[#FFF4EA]">
                  <HelpCircle className="h-4 w-4 text-[#FF8239]" />
                  <span>{attempt.hints_used_count}</span>
                </p>
              </div>
              <div className="col-span-2 rounded-xl border border-emerald-400/45 bg-emerald-400/10 p-4 text-center lg:col-span-1">
                <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-200">Status</p>
                <p className="mt-1 font-display text-lg font-extrabold text-emerald-300">COMPLETED</p>
              </div>
            </div>

            {/* 3 Animated Achievement Cards */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {achievementCards.map((card, i) => {
                const Icon = card.icon;
                return (
                  <motion.div
                    key={card.round}
                    initial={{ opacity: 0, y: 14 }}
                    animate={stage >= 4 ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                    transition={{ delay: 0.12 * i, duration: 0.45 }}
                    className="flex items-center justify-between rounded-2xl border border-[#FF8239]/40 bg-gradient-to-br from-[#241C17] to-[#100D0B] p-4 shadow-[0_0_24px_rgba(255,130,57,0.12)]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl border border-[#FF8239]/55 bg-[#FF8239]/15 p-2.5">
                        <Icon className="h-5 w-5 text-[#FF8239]" />
                      </div>
                      <div>
                        <p className="font-mono text-[10px] font-bold tracking-widest text-[#FFAB69]">
                          {card.round}
                        </p>
                        <p className="font-display text-sm font-bold text-[#FFF4EA]">{card.title}</p>
                      </div>
                    </div>
                    <span className="rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
                      +{card.points} Points
                    </span>
                  </motion.div>
                );
              })}
            </div>

            {/* Coordinator Verification Banner */}
            <div className="flex items-center justify-center gap-2.5 rounded-xl border border-[#FF8239]/45 bg-[#FF8239]/10 px-4 py-3 text-center text-xs font-medium text-[#FFAB69] sm:text-sm">
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#FF8239]" />
              <span>Show this completion screen to the event coordinator for verification.</span>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col justify-center gap-3 pt-1 sm:flex-row sm:flex-wrap">
              <Link to="/leaderboard" className="w-full sm:w-auto">
                <PixelButton variant="primary" size="lg" className="min-h-[48px] w-full justify-center">
                  <Trophy className="h-4 w-4" />
                  <span>View Leaderboard</span>
                </PixelButton>
              </Link>
              <PixelButton
                type="button"
                variant="secondary"
                size="lg"
                disabled={downloadingPng}
                onClick={handleDownloadCard}
                className="min-h-[48px] w-full justify-center sm:w-auto"
              >
                <Download className="h-4 w-4" />
                <span>{downloadingPng ? 'Generating PNG...' : 'Download Result Card'}</span>
              </PixelButton>
              <Link to="/" className="w-full sm:w-auto">
                <PixelButton variant="ghost" size="lg" className="min-h-[48px] w-full justify-center">
                  <Home className="h-4 w-4" />
                  <span>Back to Home</span>
                </PixelButton>
              </Link>
            </div>

            {downloadNote && (
              <p className="text-center font-mono text-xs text-[#FFAB69]">{downloadNote}</p>
            )}

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => {
                  logoutParticipant();
                  navigate('/register', { replace: true });
                }}
                className="font-mono text-xs text-[#C8BDB5]/80 underline underline-offset-4 transition-colors hover:text-[#FFAB69]"
              >
                Finished on a shared computer? Switch participant session
              </button>
            </div>
          </PixelCard>
        </motion.div>
      </div>
    </div>
  );
}
