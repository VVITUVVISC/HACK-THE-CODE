import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function LoadingScreen({ onDone }: { onDone?: () => void }) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const start = performance.now();
    const duration = 420;
    let raf = 0;

    const step = (now: number) => {
      const pct = Math.min(100, Math.round(((now - start) / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        raf = requestAnimationFrame(step);
      } else {
        setTimeout(() => {
          setVisible(false);
          onDone?.();
        }, 80);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#09090A] px-6"
        >
          <div className="relative flex w-full max-w-sm flex-col items-center gap-5">
            <div className="relative h-16 w-16">
              <div className="absolute inset-0 animate-spin rounded-full border-2 border-[#FF8239]/25 border-t-[#FF8239]" />
              <div
                className="absolute inset-2 animate-spin rounded-full border-2 border-[#FFAB69]/25 border-b-[#FF5817]"
                style={{ animationDirection: 'reverse', animationDuration: '1.2s' }}
              />
              <div className="absolute inset-5 rounded-full bg-[#FF8239]/40 shadow-orange-glow" />
            </div>

            <p className="font-display text-center text-xs font-bold tracking-[0.22em] text-[#FFAB69]">
              INITIALIZING HACK THE CODE
            </p>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#191512]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#FF5817] via-[#FF8239] to-[#FFE3CE] transition-all duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex w-full items-center justify-between font-mono text-[11px] text-[#C8BDB5]">
              <span>VVISC // ARENA</span>
              <span className="font-semibold text-[#FF8239]">{progress}%</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
