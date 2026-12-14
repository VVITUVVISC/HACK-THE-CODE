import { Clock } from 'lucide-react';
import { formatDurationSeconds } from '../../utils/formatters';

export function CountdownTimer({ seconds, className = '' }: { seconds: number; className?: string }) {
  const isCritical = seconds < 60;
  const isWarning = seconds >= 60 && seconds <= 300;

  const palette = isCritical
    ? 'border-[#FF5757] bg-[#FF5757]/15 text-[#FF5757] animate-pulse shadow-[0_0_20px_rgba(255,87,87,0.4)]'
    : isWarning
      ? 'border-amber-400 bg-amber-400/12 text-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.28)]'
      : 'border-[#FF8239] bg-[#FF8239]/12 text-[#FFAB69] shadow-[0_0_20px_rgba(255,130,57,0.28)]';

  return (
    <div
      className={`inline-flex items-center gap-2.5 rounded-xl border px-4 py-1.5 font-display text-sm font-bold tracking-widest ${palette} ${className}`}
      aria-live="polite"
    >
      <Clock className="h-4 w-4 shrink-0" />
      <span>{formatDurationSeconds(seconds)}</span>
    </div>
  );
}
