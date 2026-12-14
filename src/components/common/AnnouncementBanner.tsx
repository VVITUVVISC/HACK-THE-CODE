import { Megaphone, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useEvent } from '../../context/EventContext';

export function AnnouncementBanner() {
  const { announcement, isLocalMode } = useEvent();

  const showLocalBadge = isLocalMode && !import.meta.env.PROD;

  if (!announcement && !showLocalBadge) return null;

  const palette =
    announcement?.severity === 'urgent'
      ? 'border-[#FF5757]/40 bg-[#FF5757]/10 text-[#FF5757]'
      : announcement?.severity === 'warning'
        ? 'border-amber-400/40 bg-amber-400/10 text-amber-300'
        : announcement?.severity === 'success'
          ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300'
          : 'border-[rgba(255,130,57,0.22)] bg-[#100D0B]/95 text-[#C8BDB5]';

  const Icon =
    announcement?.severity === 'urgent'
      ? AlertTriangle
      : announcement?.severity === 'success'
        ? CheckCircle2
        : Megaphone;

  return (
    <div className={`relative z-50 border-b px-4 py-1.5 text-xs ${palette}`}>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        {announcement ? (
          <div className="flex items-center gap-2 font-mono">
            <Icon className="h-3.5 w-3.5 shrink-0 text-[#FF8239]" />
            <span>{announcement.message}</span>
          </div>
        ) : (
          <span />
        )}
        {showLocalBadge && (
          <span className="rounded-full border border-[#FF8239]/40 bg-[#FF8239]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#FFAB69]">
            LOCAL DEV MODE
          </span>
        )}
      </div>
    </div>
  );
}
