import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { PixelButton } from '../common/PixelButton';

export const SINGLE_ATTEMPT_RULE_TEXT =
  'One wrong submission ends your hunt. Check your answer carefully. Run Code and Hint do not count as submissions.';

export function SingleAttemptWarningBanner({
  className = '',
  previewLabel = 'Run Code',
}: {
  className?: string;
  previewLabel?: string;
}) {
  const text =
    previewLabel === 'Run Code'
      ? SINGLE_ATTEMPT_RULE_TEXT
      : `One wrong submission ends your hunt. Check your answer carefully. ${previewLabel} and Hint do not count as submissions.`;
  return (
    <div
      className={`flex items-start gap-2.5 rounded-xl border border-[#FF5757]/45 bg-[#FF5757]/10 px-4 py-2.5 text-xs text-[#FFD7D7] ${className}`}
      role="note"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5757]" />
      <span className="leading-relaxed">{text}</span>
    </div>
  );
}

interface SubmitConfirmModalProps {
  open: boolean;
  submitting: boolean;
  roundNumber: 1 | 2 | 3;
  summaryText?: string;
  onReview: () => void;
  onConfirm: () => void;
}

export function SubmitConfirmModal({
  open,
  submitting,
  roundNumber,
  summaryText,
  onReview,
  onConfirm,
}: SubmitConfirmModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-submit-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-md rounded-2xl border border-[#FF8239]/70 bg-gradient-to-b from-[#241C17] to-[#100D0B] p-6 shadow-[0_0_48px_rgba(255,87,87,0.22)]"
          >
            <div className="flex items-start gap-3">
              <div className="rounded-xl border border-[#FF5757]/50 bg-[#FF5757]/15 p-2.5">
                <ShieldAlert className="h-6 w-6 text-[#FF5757]" />
              </div>
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#FFAB69]">
                  ROUND 0{roundNumber} OFFICIAL SUBMISSION
                </p>
                <h2 id="confirm-submit-title" className="mt-1 font-display text-lg font-bold text-[#FFF4EA]">
                  Submit your final answer for this round?
                </h2>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#C8BDB5]">
              If this answer is wrong, you will be eliminated immediately. You cannot retry.
            </p>

            {summaryText && (
              <div className="mt-3 rounded-xl border border-[rgba(255,130,57,0.25)] bg-[#09090A] px-3.5 py-2.5 font-mono text-xs text-[#FFAB69]">
                {summaryText}
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <PixelButton
                type="button"
                variant="secondary"
                size="md"
                disabled={submitting}
                onClick={onReview}
                className="min-h-[44px] w-full justify-center sm:w-auto"
              >
                {roundNumber === 3 ? 'Cancel' : 'Review answer'}
              </PixelButton>
              <PixelButton
                type="button"
                variant="primary"
                size="md"
                disabled={submitting}
                onClick={onConfirm}
                className="min-h-[44px] w-full justify-center sm:w-auto"
              >
                {submitting
                  ? roundNumber === 3
                    ? 'Verifying your answer...'
                    : 'Checking your submission…'
                  : 'Confirm Submission'}
              </PixelButton>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
