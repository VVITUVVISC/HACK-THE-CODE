import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Lightbulb, X } from 'lucide-react';
import { PixelButton } from '../common/PixelButton';

interface HintModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  loading: boolean;
  penalty: number;
  unlockedHintText: string | null;
}

export function HintModal({
  open,
  onClose,
  onConfirm,
  loading,
  penalty,
  unlockedHintText,
}: HintModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.9, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 12 }}
            className="cyber-card cyber-card-glow w-full max-w-md rounded-2xl p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-[#FFAB69]">
                <Lightbulb className="h-4 w-4 text-[#FF8239]" />
                <span>{unlockedHintText ? 'UNLOCKED HINT' : 'HINT CONFIRMATION'}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1 text-[#C8BDB5] transition-colors hover:bg-[#241C17] hover:text-[#FFF4EA]"
                aria-label="Close hint dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {unlockedHintText ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#FF8239]/40 bg-[#09090A] p-4 font-mono text-sm leading-relaxed text-[#FFF4EA]">
                  {unlockedHintText}
                </div>
                <p className="text-xs text-[#C8BDB5]">
                  You have already unlocked this hint. Re-opening it does not deduct any additional points.
                </p>
                <div className="flex justify-end">
                  <PixelButton variant="primary" size="sm" onClick={onClose}>
                    Got It
                  </PixelButton>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-start gap-3 rounded-xl border border-amber-400/40 bg-amber-400/10 p-3.5 text-sm text-amber-200">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                  <p>
                    Using this hint will deduct <span className="font-bold text-[#FFAB69]">{penalty} points</span>. Do
                    you want to continue?
                  </p>
                </div>
                <div className="flex items-center justify-end gap-3">
                  <PixelButton variant="ghost" size="sm" onClick={onClose} disabled={loading}>
                    Cancel
                  </PixelButton>
                  <PixelButton variant="primary" size="sm" onClick={onConfirm} disabled={loading}>
                    {loading ? 'Unlocking...' : 'Use Hint'}
                  </PixelButton>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
