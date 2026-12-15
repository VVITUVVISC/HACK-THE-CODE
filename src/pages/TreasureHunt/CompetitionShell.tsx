import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Maximize2, Minimize2, Sparkles } from 'lucide-react';
import { VviscLogo, VvitLogo } from '../../components/common/OfficialLogos';
import { CountdownTimer } from '../../components/competition/CountdownTimer';
import { HintModal } from '../../components/competition/HintModal';
import { RoundStepper } from '../../components/competition/RoundStepper';
import { GlobalArenaBackground } from '../../components/three/GlobalArenaBackground';
import { useEvent } from '../../context/EventContext';
import { useParticipant } from '../../context/ParticipantContext';
import { apiClient } from '../../services/apiClient';

interface CompetitionShellProps {
  roundNumber: 1 | 2 | 3;
  children: (ctx: {
    openHintModal: () => void;
    score: number;
  }) => React.ReactNode;
}

export function CompetitionShell({ roundNumber, children }: CompetitionShellProps) {
  const { settings } = useEvent();
  const { state, loading, remainingSeconds, refreshState } = useParticipant();
  const navigate = useNavigate();

  const [hintOpen, setHintOpen] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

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
    if (state.attempt.status === 'completed') {
      navigate('/hunt/congratulations', { replace: true });
      return;
    }
    if (
      state.attempt.status === 'time_expired' ||
      state.attempt.status === 'eliminated' ||
      state.attempt.status === 'disqualified'
    ) {
      navigate('/result', { replace: true });
      return;
    }
    const rp = state.rounds?.find((r) => r.round_number === roundNumber);
    if (!rp || rp.status === 'locked') {
      navigate(`/hunt/round-${state.attempt.current_round}`, { replace: true });
    }
  }, [loading, state, roundNumber, navigate]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  if (loading || !state?.attempt) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090A] font-display text-xs text-[#FFAB69]">
        SYNCING MISSION CONTROL...
      </div>
    );
  }

  const usedHint = state.hints_used?.find((h) => h.round_number === roundNumber);
  const currentQuestion = state.questions?.find((q) => q.round_number === roundNumber);
  const penalty = currentQuestion?.hint_penalty_override ?? settings?.hint_penalty ?? 10;

  const handleConfirmHint = async () => {
    setHintLoading(true);
    try {
      await apiClient.useHint(roundNumber);
      await refreshState();
    } finally {
      setHintLoading(false);
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[#09090A] text-[#FFF4EA]">
      <GlobalArenaBackground variant={roundNumber === 3 ? 'coding' : 'hunt'} />

      {/* Mission Control Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[rgba(255,130,57,0.28)] bg-[#09090A]/90 px-4 py-2.5 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <VviscLogo imgClassName="h-9" />
            <div>
              <span className="font-display text-xs font-extrabold tracking-wider text-[#FF8239]">
                HACK THE CODE
              </span>
              <p className="font-mono text-[11px] text-[#C8BDB5]">
                ID: <span className="text-[#FFF4EA]">{state.participant.participant_code}</span> &bull; R0{roundNumber}
                {state.attempt.selected_language && (
                  <>
                    {' '}
                    &bull; <span className="uppercase text-[#FFAB69]">{state.attempt.selected_language}</span>
                  </>
                )}
              </p>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl border border-[rgba(255,130,57,0.3)] bg-[#191512] px-2.5 py-1 font-mono text-[11px] sm:px-3 sm:text-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#FF8239]" />
              <span className="hidden text-[#C8BDB5] sm:inline">SCORE:</span>
              <span className="font-bold text-[#FFAB69]">{state.attempt.total_score}</span>
            </div>
          </div>

          <RoundStepper rounds={state.rounds ?? []} activeRound={roundNumber} />

          <div className="flex items-center gap-2.5">
            <CountdownTimer seconds={remainingSeconds} />
            <button
              type="button"
              onClick={toggleFullscreen}
              title="Toggle Fullscreen"
              className="hidden rounded-xl border border-[rgba(255,130,57,0.28)] bg-[#191512] p-2 text-[#C8BDB5] transition-colors hover:border-[#FF8239] hover:text-[#FF8239] sm:inline-flex"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
            <VvitLogo imgClassName="h-7 sm:h-8" className="px-1.5 py-0.5" />
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1">
        {children({
          openHintModal: () => setHintOpen(true),
          score: state.attempt.total_score,
        })}
      </main>

      <HintModal
        open={hintOpen}
        onClose={() => setHintOpen(false)}
        onConfirm={handleConfirmHint}
        loading={hintLoading}
        penalty={penalty}
        unlockedHintText={usedHint?.hint_text ?? null}
      />
    </div>
  );
}
