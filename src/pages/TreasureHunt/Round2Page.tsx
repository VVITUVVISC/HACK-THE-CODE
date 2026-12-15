import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, KeyRound, Lightbulb, Lock, Send } from 'lucide-react';
import { PixelButton } from '../../components/common/PixelButton';
import { PixelCard } from '../../components/common/PixelCard';
import {
  SingleAttemptWarningBanner,
  SubmitConfirmModal,
} from '../../components/competition/SubmitConfirmModal';
import { useParticipant } from '../../context/ParticipantContext';
import { ApiError, apiClient } from '../../services/apiClient';
import { CompetitionShell } from './CompetitionShell';

export function Round2Page() {
  const { state, refreshState } = useParticipant();
  const navigate = useNavigate();

  const [singleAnswer, setSingleAnswer] = useState('');
  const [operatorInput, setOperatorInput] = useState('');
  const [remainderInput, setRemainderInput] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [explanation, setExplanation] = useState<string | null>(null);
  const pendingSubmissionIdRef = useRef<string | null>(null);

  const question = state?.questions?.find((q) => q.round_number === 2);
  const roundProgress = state?.rounds?.find((r) => r.round_number === 2);
  const clue1 = state?.clues?.find((c) => c.round_number === 1);
  const clue2 = state?.clues?.find((c) => c.round_number === 2);
  const isCompleted = roundProgress?.status === 'completed' || Boolean(clue2);
  const isDualMode = question?.answer_type === 'dual';
  const mcqOptions = question?.puzzle_payload?.options ?? [];

  const operatorLabel = question?.puzzle_payload?.operator_label ?? 'Operator';
  const secondLabel = question?.puzzle_payload?.second_label ?? 'Required Remainder';
  const operatorPlaceholder = question?.puzzle_payload?.operator_placeholder ?? 'e.g. % or Modulo';
  const secondPlaceholder = question?.puzzle_payload?.second_placeholder ?? 'e.g. 2';

  const handleOpenConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (isDualMode) {
      if (!operatorInput.trim() || !remainderInput.trim()) {
        setErrorMsg('Please enter both the operator and the required remainder before submitting.');
        setShakeKey((k) => k + 1);
        return;
      }
    } else if (!singleAnswer.trim()) {
      setErrorMsg(
        mcqOptions.length > 0
          ? 'Please select one of the options before submitting.'
          : 'Please enter your answer before submitting.',
      );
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
      const res = await apiClient.submitRoundAnswer(
        2,
        isDualMode
          ? {
              operator: operatorInput.trim(),
              remainder: remainderInput.trim(),
              submission_id: submissionId,
            }
          : {
              answer: singleAnswer.trim(),
              submission_id: submissionId,
            },
      );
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
      setConfirmOpen(false);
      setErrorMsg(
        err instanceof Error
          ? `${err.message} (No false elimination issued — retry when ready.)`
          : 'Network interruption while checking submission. Please retry.',
      );
      setShakeKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CompetitionShell roundNumber={2}>
      {({ openHintModal }) => (
        <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
          {clue1 && (
            <div className="flex items-center justify-between rounded-xl border border-[#FF8239]/50 bg-[#FF8239]/10 px-4 py-3 text-sm">
              <span className="font-mono font-semibold text-[#FFAB69]">
                CLUE 01 COLLECTED: <span className="text-[#FFF4EA]">{clue1.clue_text}</span>
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ rotate: [-6, 6, -6], y: [0, -3, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="rounded-xl border border-[#FF8239]/50 bg-[#191512] p-2.5"
              >
                <KeyRound className="h-6 w-6 text-[#FF8239]" />
              </motion.div>
              <div>
                <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#FF8239]">
                  ROUND 02 — THE SECRET CONCEPT
                </span>
                <h1 className="font-display text-2xl font-bold text-[#FFF4EA] sm:text-3xl">
                  {question?.title ?? 'Discover the Secret Key'}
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
                <span>Next: Round 03</span>
              </div>
            </div>
          </div>

          <PixelCard glow="orange" className="space-y-6 p-6 sm:p-8">
            {question?.puzzle_payload?.badge && (
              <div className="inline-block rounded-xl border border-[#FF8239]/55 bg-[#09090A] px-4 py-2 font-mono text-sm font-bold text-[#FFAB69]">
                {question.puzzle_payload.badge}
              </div>
            )}

            <p className="whitespace-pre-line text-base leading-relaxed text-[#C8BDB5] sm:text-lg">
              {question?.description}
            </p>

            {isCompleted && clue2 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-4 rounded-2xl border border-[#FF8239] bg-gradient-to-br from-[#241C17] to-[#100D0B] p-6 text-center shadow-[0_0_32px_rgba(255,130,57,0.25)]"
              >
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                  className="rounded-full border border-[#FF8239] bg-[#FF8239]/15 p-4"
                >
                  <KeyRound className="h-10 w-10 text-[#FFAB69]" />
                </motion.div>
                <span className="font-display text-xs font-bold tracking-widest text-[#FF8239]">
                  {clue2.clue_title}
                </span>
                <p className="font-display text-xl font-bold text-[#FFF4EA] sm:text-2xl">
                  {clue2.clue_text}
                </p>
                {explanation && <p className="text-sm text-[#C8BDB5]">{explanation}</p>}
                <PixelButton variant="primary" size="lg" onClick={() => navigate('/hunt/round-3')}>
                  <span>Unlock Final Vault (Round 3)</span>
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

                {isDualMode ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block font-mono text-xs font-semibold uppercase tracking-wider text-[#FFAB69]">
                        {operatorLabel} <span className="text-[#FF8239]">*</span>
                      </label>
                      <input
                        type="text"
                        value={operatorInput}
                        disabled={submitting}
                        onChange={(e) => {
                          pendingSubmissionIdRef.current = null;
                          setOperatorInput(e.target.value);
                        }}
                        placeholder={operatorPlaceholder}
                        className="cyber-input min-h-[48px] w-full rounded-xl px-4 py-3 font-mono text-base"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block font-mono text-xs font-semibold uppercase tracking-wider text-[#FFAB69]">
                        {secondLabel} <span className="text-[#FF8239]">*</span>
                      </label>
                      <input
                        type="text"
                        value={remainderInput}
                        disabled={submitting}
                        onChange={(e) => {
                          pendingSubmissionIdRef.current = null;
                          setRemainderInput(e.target.value);
                        }}
                        placeholder={secondPlaceholder}
                        className="cyber-input min-h-[48px] w-full rounded-xl px-4 py-3 font-mono text-base"
                      />
                    </div>
                  </div>
                ) : mcqOptions.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {mcqOptions.map((opt) => {
                      const active = singleAnswer === opt.value;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          disabled={submitting}
                          onClick={() => {
                            pendingSubmissionIdRef.current = null;
                            setErrorMsg(null);
                            setSingleAnswer(opt.value);
                          }}
                          className={`flex min-h-[56px] items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
                            active
                              ? 'border-[#FF8239] bg-[#FF8239]/15 text-[#FFF4EA] shadow-[0_0_20px_rgba(255,130,57,0.28)]'
                              : 'border-[rgba(255,130,57,0.28)] bg-[#09090A] text-[#C8BDB5] hover:border-[#FF8239]/70 hover:text-[#FFF4EA]'
                          }`}
                        >
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-display text-xs font-bold ${
                              active
                                ? 'border-[#FF8239] bg-[#FF8239] text-[#09090A]'
                                : 'border-[rgba(255,130,57,0.35)] bg-[#191512] text-[#FFAB69]'
                            }`}
                          >
                            {opt.label}
                          </span>
                          <span className="font-mono text-sm font-medium sm:text-base">{opt.display}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div>
                    <label className="mb-1.5 block font-mono text-xs font-semibold uppercase tracking-wider text-[#FFAB69]">
                      Your Answer <span className="text-[#FF8239]">*</span>
                    </label>
                    <input
                      type="text"
                      value={singleAnswer}
                      disabled={submitting}
                      onChange={(e) => {
                        pendingSubmissionIdRef.current = null;
                        setSingleAnswer(e.target.value);
                      }}
                      placeholder="Enter concept or operator..."
                      className="cyber-input min-h-[48px] w-full rounded-xl px-4 py-3 font-mono text-base"
                    />
                  </div>
                )}

                <div className="flex justify-end">
                  <PixelButton
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={submitting}
                    className="min-h-[48px] w-full justify-center sm:w-auto"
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
            roundNumber={2}
            summaryText={
              isDualMode
                ? `${operatorLabel}: ${operatorInput.trim()} | ${secondLabel}: ${remainderInput.trim()}`
                : `Selected Answer: ${
                    mcqOptions.find((o) => o.value === singleAnswer)?.display ?? singleAnswer.trim()
                  }`
            }
            onReview={() => setConfirmOpen(false)}
            onConfirm={handleConfirmSubmission}
          />
        </div>
      )}
    </CompetitionShell>
  );
}
