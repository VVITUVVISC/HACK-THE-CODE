import { Check, Lock, Unlock } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { RoundProgressItem } from '../../types';

export function RoundStepper({
  rounds,
  activeRound,
}: {
  rounds: RoundProgressItem[];
  activeRound: 1 | 2 | 3;
}) {
  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      {[1, 2, 3].map((num) => {
        const rp = rounds.find((r) => r.round_number === num);
        const status = rp?.status ?? (num === 1 ? 'unlocked' : 'locked');
        const isActive = activeRound === num;
        const canVisit = status !== 'locked';
        const isCompleted = status === 'completed';

        const pill = (
          <div
            className={`relative flex items-center gap-2 rounded-xl border px-3 py-1.5 font-display text-[11px] font-bold transition-all ${
              isCompleted
                ? 'border-[#FF8239] bg-[#FF8239]/18 text-[#FFAB69] shadow-[0_0_14px_rgba(255,130,57,0.3)]'
                : isActive
                  ? 'animate-pulse border-[#FF8239] bg-[#241C17] text-[#FFF4EA] shadow-[0_0_20px_rgba(255,130,57,0.45)]'
                  : status === 'unlocked'
                    ? 'border-[#FF8239]/50 bg-[#191512] text-[#FFF4EA]'
                    : 'border-[rgba(255,130,57,0.18)] bg-[#100D0B] text-[#C8BDB5]/45'
            }`}
          >
            {isCompleted ? (
              <span className="inline-flex items-center gap-1 text-[#FF8239]">
                <Check className="h-3.5 w-3.5" />
                <Unlock className="hidden h-3 w-3 sm:inline" />
              </span>
            ) : status === 'unlocked' ? (
              <Unlock className="h-3.5 w-3.5 text-[#FF8239]" />
            ) : (
              <Lock className="h-3.5 w-3.5 text-[#C8BDB5]/45" />
            )}
            <span>ROUND 0{num}</span>
          </div>
        );

        return (
          <div key={num} className="flex items-center gap-1.5 sm:gap-2">
            {canVisit ? <Link to={`/hunt/round-${num}`}>{pill}</Link> : <span>{pill}</span>}
            {num < 3 && (
              <div className="relative hidden h-0.5 w-6 overflow-hidden rounded-full bg-[#241C17] sm:block">
                <div
                  className={`h-full transition-all duration-500 ${
                    isCompleted
                      ? 'w-full bg-gradient-to-r from-[#FF8239] to-[#FFAB69] shadow-[0_0_8px_#FF8239]'
                      : 'w-0'
                  }`}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
