import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Code2, Lightbulb, Lock, Play, ShieldCheck, Trophy, Unlock } from 'lucide-react';
import { SingleAttemptWarningBanner } from '../../components/competition/SubmitConfirmModal';
import { PixelButton } from '../../components/common/PixelButton';
import { PixelCard } from '../../components/common/PixelCard';
import { useEvent } from '../../context/EventContext';
import { useParticipant } from '../../context/ParticipantContext';
import { apiClient } from '../../services/apiClient';

export function InstructionsPage() {
  const { settings, refreshEvent } = useEvent();
  const { state, loading, refreshState } = useParticipant();
  const navigate = useNavigate();

  const [accepted, setAccepted] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !state?.participant) {
      navigate('/register', { replace: true });
      return;
    }
    if (state?.attempt?.status === 'in_progress') {
      navigate(`/hunt/round-${state.attempt.current_round}`, { replace: true });
    } else if (state?.attempt?.status === 'completed') {
      navigate('/hunt/congratulations', { replace: true });
    } else if (
      state?.attempt?.status === 'time_expired' ||
      state?.attempt?.status === 'eliminated' ||
      state?.attempt?.status === 'disqualified'
    ) {
      navigate('/result', { replace: true });
    } else if (!loading && state?.participant && !state.participant.preferred_language) {
      navigate('/select-language', { replace: true });
    }
  }, [loading, state, navigate]);

  useEffect(() => {
    if (settings?.competition_status === 'live') return;
    const id = window.setInterval(() => {
      void refreshEvent();
    }, 5000);
    return () => window.clearInterval(id);
  }, [settings?.competition_status, refreshEvent]);

  const handleBegin = async () => {
    setError(null);
    if (!accepted) {
      setError('Please check the confirmation box before starting.');
      return;
    }
    setStarting(true);
    try {
      await apiClient.startAttempt(true, state?.participant?.preferred_language ?? undefined);
      await refreshState();
      navigate('/hunt/round-1');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start competition.');
    } finally {
      setStarting(false);
    }
  };

  if (loading || !state?.participant) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center font-display text-xs text-[#FFAB69]">
        LOADING BRIEFING...
      </div>
    );
  }

  const compStatus = settings?.competition_status ?? 'waiting';
  const isLive = compStatus === 'live';

  return (
    <div className="min-h-screen py-12">
      <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="space-y-2 text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#FF8239]">
            MISSION BRIEFING
          </p>
          <h1 className="font-display text-3xl font-black uppercase text-[#FFF4EA] sm:text-5xl">
            Your Adventure <span className="text-gradient-orange">Awaits</span>
          </h1>
          <p className="font-mono text-sm text-[#C8BDB5]">
            Explorer: <span className="font-bold text-[#FFAB69]">{state.participant.full_name || state.participant.roll_number}</span>{' '}
            &bull; ID: <span className="text-[#FFF4EA]">{state.participant.participant_code}</span>
          </p>
        </motion.div>

        {!isLive && (
          <PixelCard glow="orange" className="flex flex-col items-center gap-4 text-center">
            <div className="relative h-12 w-12">
              <div className="absolute inset-0 animate-spin rounded-full border-2 border-[#FF8239]/25 border-t-[#FF8239]" />
              <div className="absolute inset-2 animate-spin rounded-full border-2 border-[#FFAB69]/25 border-b-[#FF5817]" style={{ animationDirection: 'reverse' }} />
            </div>
            <h2 className="font-display text-sm font-bold text-[#FFAB69]">
              {compStatus === 'waiting'
                ? 'WAITING FOR ORGANIZERS TO OPEN THE HUNT'
                : compStatus === 'paused'
                  ? 'COMPETITION PAUSED BY ORGANIZERS'
                  : 'COMPETITION HAS ENDED'}
            </h2>
            <p className="max-w-lg text-sm text-[#C8BDB5]">
              {compStatus === 'waiting'
                ? 'Your registration is confirmed! This screen unlocks automatically as soon as VVISC opens the hunt.'
                : 'Please wait for instructions from the event organizers.'}
            </p>
          </PixelCard>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <PixelCard className="p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-[#FFAB69]">
              <Clock className="h-4 w-4 text-[#FF8239]" />
              <span>Total Time</span>
            </div>
            <p className="mt-2 font-display text-xl font-bold text-[#FFF4EA]">{settings?.duration_minutes ?? 15} MIN</p>
          </PixelCard>
          <PixelCard className="p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-[#FFAB69]">
              <Trophy className="h-4 w-4 text-[#FF8239]" />
              <span>Scoring System</span>
            </div>
            <p className="mt-2 font-mono text-sm font-bold text-[#FFF4EA]">
              R1:{settings?.round1_points ?? 20} + R2:{settings?.round2_points ?? 30} + R3:{settings?.round3_points ?? 50}
            </p>
          </PixelCard>
          <PixelCard className="p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-[#FFAB69]">
              <Lightbulb className="h-4 w-4 text-amber-400" />
              <span>Hint &amp; Elimination</span>
            </div>
            <p className="mt-2 font-mono text-sm font-bold text-[#FFF4EA]">
              Hint -{settings?.hint_penalty ?? 10} pts | 1 Wrong = Eliminated
            </p>
          </PixelCard>
        </div>

        {/* Selected Language Banner (changeable until Begin Hunt) */}
        <PixelCard className="flex flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5 text-sm">
            <Code2 className="h-5 w-5 text-[#FF8239]" />
            <span>
              Selected Language:{' '}
              <span className="font-display font-bold uppercase text-[#FFAB69]">
                {state.participant.preferred_language === 'c'
                  ? 'C Programming'
                  : state.participant.preferred_language === 'java'
                    ? 'Java'
                    : 'Python'}
              </span>
            </span>
          </div>
          <Link
            to="/select-language"
            className="rounded-lg border border-[#FF8239]/40 bg-[#100D0B] px-3 py-1.5 font-mono text-xs font-semibold text-[#FFAB69] transition-colors hover:border-[#FF8239] hover:text-[#FFF4EA]"
          >
            Change Language
          </Link>
        </PixelCard>

        <PixelCard glow="orange" className="space-y-4">
          <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#FF8239]">
            THREE CONNECTED LEVELS
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              { level: 1, title: 'Level 1: Decode the Map', stateLabel: 'AVAILABLE', unlocked: true },
              { level: 2, title: 'Level 2: Secret Key', stateLabel: 'LOCKED', unlocked: false },
              { level: 3, title: 'Level 3: Unlock Vault', stateLabel: 'LOCKED', unlocked: false },
            ].map((lvl) => (
              <div
                key={lvl.level}
                className={`flex items-center justify-between rounded-xl border p-4 ${
                  lvl.unlocked
                    ? 'border-[#FF8239] bg-[#FF8239]/12 text-[#FFF4EA]'
                    : 'border-[rgba(255,130,57,0.18)] bg-[#100D0B] text-[#C8BDB5]/55'
                }`}
              >
                <div>
                  <p className="font-display text-[10px] font-bold text-[#FF8239]">ROUND 0{lvl.level}</p>
                  <p className="mt-1 text-sm font-bold">{lvl.title}</p>
                  <p className="mt-1 font-mono text-[11px]">{lvl.stateLabel}</p>
                </div>
                {lvl.unlocked ? (
                  <Unlock className="h-5 w-5 text-[#FF8239]" />
                ) : (
                  <Lock className="h-5 w-5 text-[#C8BDB5]/45" />
                )}
              </div>
            ))}
          </div>
        </PixelCard>

        <PixelCard className="space-y-3">
          <div className="flex items-center gap-2 font-display text-xs font-bold uppercase text-[#FFF4EA]">
            <ShieldCheck className="h-4 w-4 text-[#FF8239]" />
            <span>COMPETITION RULES</span>
          </div>
          <ul className="grid grid-cols-1 gap-2 text-sm text-[#C8BDB5] sm:grid-cols-2">
            {(settings?.rules_json ?? []).map((r, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-[#FF8239]">&gt;</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </PixelCard>

        <PixelCard glow="orange" className="space-y-5">
          <SingleAttemptWarningBanner />

          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#FF8239]"
            />
            <span className="text-sm font-medium text-[#FFF4EA]">
              I have read and understood the competition instructions and single-attempt elimination rule.
              (Clicking Begin the Hunt permanently locks your language and starts your official{' '}
              {settings?.duration_minutes ?? 15}-minute server timer.)
            </span>
          </label>

          {error && (
            <div className="rounded-xl border border-[#FF5757]/60 bg-[#FF5757]/15 p-3 text-xs text-[#FF5757]">
              {error}
            </div>
          )}

          <div className="flex justify-center">
            <PixelButton
              variant="primary"
              size="lg"
              disabled={!isLive || !accepted || starting}
              onClick={handleBegin}
              className="w-full sm:w-auto sm:min-w-[280px]"
            >
              <Play className="h-5 w-5 fill-current" />
              <span>{starting ? 'STARTING TIMER...' : 'BEGIN THE HUNT'}</span>
            </PixelButton>
          </div>
        </PixelCard>
      </div>
    </div>
  );
}
