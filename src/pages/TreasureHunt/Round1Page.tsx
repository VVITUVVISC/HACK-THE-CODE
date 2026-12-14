import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Lightbulb, Lock, Send, Unlock } from 'lucide-react';
import { PixelButton } from '../../components/common/PixelButton';
import { PixelCard } from '../../components/common/PixelCard';
import {
  SingleAttemptWarningBanner,
  SubmitConfirmModal,
} from '../../components/competition/SubmitConfirmModal';
import { CompanionBugBotIcon } from '../../components/three/BugBotBadge';
import { useParticipant } from '../../context/ParticipantContext';
import { usePyodideRunner } from '../../hooks/usePyodideRunner';
import { ApiError, apiClient } from '../../services/apiClient';
import { CompetitionShell } from './CompetitionShell';

export function Round1Page() {
  const { state, refreshState } = useParticipant();
  const navigate = useNavigate();
  usePyodideRunner(state?.attempt?.selected_language === 'python');

  const [answer, setAnswer] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [explanation, setExplanation] = useState<string | null>(null);
  const pendingSubmissionIdRef = useRef<string | null>(null);

  const question = state?.questions?.find((q) => q.round_number === 1);
  const roundProgress = state?.rounds?.find((r) => r.round_number === 1);
  const unlockedClue = state?.clues?.find((c) => c.round_number === 1);
  const isCompleted = roundProgress?.status === 'completed' || Boolean(unlockedClue);

  const handleOpenConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!answer.trim()) {
      setErrorMsg('Please enter a numeric answer before submitting.');
      setShakeKey((k) => k + 1);
      return;
    }
    if (!pendingSubmissionIdRef.current) {
      pendingSubmissionIdRef.current = crypto.randomUUID();
    }
    setConfirmOpen(true);
  };

  const handleConfirmSubmission = async () => {
    setErrorMsg(null);
    setSubmitting(true);
    const submissionId = pendingSubmissionIdRef.current ?? crypto.randomUUID();
    pendingSubmissionIdRef.current = submissionId;

    try {
      const res = await apiClient.submitRoundAnswer(1, {
        answer: answer.trim(),
        submission_id: submissionId,
      });
      await refreshState();
      setConfirmOpen(false);
      pendingSubmissionIdRef.current = null;

      if (res.eliminated) {
        navigate('/result', { replace: true });
        return;
      }
      if (res.correct) {
        setExplanation(res.explanation ?? null);
      } else {
        setErrorMsg(res.message || 'Submission could not be verified.');
        setShakeKey((k) => k + 1);
      }
    } catch (err) {
      await refreshState();
      if (err instanceof ApiError && (err.payload?.expired || err.statusCode === 403)) {
        setConfirmOpen(false);
        navigate('/result', { replace: true });
        return;
      }
      // Network interruption: allow safe retry of the exact snapshot
      setConfirmOpen(false);
      setErrorMsg(
        err instanceof Error
          ? `${err.message} (No false elimination issued — recheck and retry.)`
          : 'Network interruption while checking submission. Please retry.',
      );
      setShakeKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const tiles = question?.puzzle_payload?.tiles ?? question?.puzzle_payload?.items ?? [];

  return (
    <CompetitionShell roundNumber={1}>
      {({ openHintModal }) => (
        <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CompanionBugBotIcon />
              <div>
                <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#FF8239]">
                  ROUND 01 — THE HIDDEN COORDINATE
                </span>
                <h1 className="font-display text-2xl font-bold text-[#FFF4EA] sm:text-3xl">
                  {question?.title ?? 'Decode the Map'}
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {question?.hint_enabled !== false && (
                <PixelButton variant="secondary" size="sm" disabled={submitting} onClick={openHintModal}>
                  <Lightbulb className="h-4 w-4 text-amber-400" />
                  <span>Hint</span>
                </PixelButton>
              )}
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(255,130,57,0.25)] bg-[#191512] px-3 py-1.5 font-mono text-xs text-[#C8BDB5]">
                <Lock className="h-3.5 w-3.5 text-[#FF8239]" />
                <span>Next: Round 02</span>
              </div>
            </div>
          </div>

          <PixelCard glow="orange" className="space-y-6 p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <Compass className="mt-1 h-5 w-5 shrink-0 text-[#FF8239]" />
              <p className="whitespace-pre-line text-base leading-relaxed text-[#C8BDB5]">
                {question?.description}
              </p>
            </div>

            {question?.puzzle_payload?.badge && (
              <div className="inline-block rounded-xl border border-[#FF8239]/55 bg-[#09090A] px-4 py-2 font-mono text-sm font-bold text-[#FFAB69]">
                {question.puzzle_payload.badge}
              </div>
            )}

            {tiles.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-3.5 rounded-2xl border border-[rgba(255,130,57,0.25)] bg-[#09090A] p-6">
                {tiles.map((tile, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: idx * 0.08 }}
                    whileHover={{ y: -4 }}
                    className="flex h-16 min-w-[4.2rem] items-center justify-center rounded-2xl border border-[#FF8239]/60 bg-gradient-to-b from-[#241C17] to-[#100D0B] px-4 font-display text-2xl font-black text-[#FFAB69] shadow-[0_0_22px_rgba(255,130,57,0.22)] sm:h-20 sm:min-w-[5rem] sm:text-3xl"
                  >
                    {tile}
                  </motion.div>
                ))}
              </div>
            )}

            {isCompleted && unlockedClue ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-4 rounded-2xl border border-[#FF8239] bg-gradient-to-br from-[#241C17] to-[#100D0B] p-6 text-center shadow-[0_0_32px_rgba(255,130,57,0.25)]"
              >
                <div className="rounded-full border border-[#FF8239] bg-[#FF8239]/15 p-3.5 shadow-[0_0_20px_rgba(255,130,57,0.35)]">
                  <Unlock className="h-8 w-8 text-[#FFAB69]" />
                </div>
                <span className="font-display text-xs font-bold tracking-widest text-[#FF8239]">
                  {unlockedClue.clue_title}
                </span>
                <p className="font-display text-xl font-bold text-[#FFF4EA] sm:text-2xl">
                  {unlockedClue.clue_text}
                </p>
                {explanation && <p className="text-sm text-[#C8BDB5]">{explanation}</p>}
                <PixelButton variant="primary" size="lg" onClick={() => navigate('/hunt/round-2')}>
                  <span>Proceed to Round 2</span>
                  <ArrowRight className="h-4 w-4" />
                </PixelButton>
              </motion.div>
            ) : (
              <form
                key={shakeKey}
                onSubmit={handleOpenConfirm}
                className={`space-y-4 ${errorMsg ? 'animate-shake' : ''}`}
              >
                <SingleAttemptWarningBanner />

                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    value={answer}
                    disabled={submitting}
                    onChange={(e) => {
                      pendingSubmissionIdRef.current = null;
                      setAnswer(e.target.value);
                    }}
                    placeholder="Enter the hidden coordinate number..."
                    className="cyber-input min-h-[48px] flex-1 rounded-xl px-4 py-3 font-mono text-base"
                  />
                  <PixelButton
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={submitting}
                    className="min-h-[48px] justify-center"
                  >
                    <Send className="h-4 w-4" />
                    <span>{submitting ? 'Checking your submission…' : 'Submit Answer'}</span>
                  </PixelButton>
                </div>

                {errorMsg && (
                  <div className="rounded-xl border border-[#FF5757]/60 bg-[#FF5757]/12 px-4 py-2.5 text-sm text-[#FF5757]">
                    {errorMsg}
                  </div>
                )}
              </form>
            )}
          </PixelCard>

          <SubmitConfirmModal
            open={confirmOpen}
            submitting={submitting}
            roundNumber={1}
            summaryText={`Coordinate Answer: ${answer.trim()}`}
            onReview={() => setConfirmOpen(false)}
            onConfirm={handleConfirmSubmission}
          />
        </div>
      )}
    </CompetitionShell>
  );
}
