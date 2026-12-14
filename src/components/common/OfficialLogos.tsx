import { motion } from 'framer-motion';

export const VVISC_LOGO_SRC = '/assets/logos/vvisc-logo.png';
export const VVIT_LOGO_SRC = '/assets/logos/vvit-logo.png';

interface LogoProps {
  className?: string;
  imgClassName?: string;
  withFrame?: boolean;
}

export function VviscLogo({ className = '', imgClassName = 'h-12', withFrame = false }: LogoProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={`inline-flex shrink-0 items-center justify-center transition-all duration-300 hover:scale-[1.04] ${
        withFrame
          ? 'rounded-full border border-[#FF8239]/35 bg-[#191512]/90 p-1.5 shadow-[0_0_18px_rgba(255,130,57,0.16)] hover:border-[#FF8239]/70 hover:shadow-[0_0_24px_rgba(255,130,57,0.35)]'
          : 'rounded-full hover:drop-shadow-[0_0_12px_rgba(255,130,57,0.45)]'
      } ${className}`}
    >
      <img
        src={VVISC_LOGO_SRC}
        alt="VVISC Official Logo"
        className={`w-auto object-contain select-none ${imgClassName}`}
        draggable={false}
      />
    </motion.div>
  );
}

export function VvitLogo({ className = '', imgClassName = 'h-11', withFrame = true }: LogoProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={`inline-flex shrink-0 items-center justify-center transition-all duration-300 hover:scale-[1.04] ${
        withFrame
          ? 'rounded-xl border border-[#FF8239]/35 bg-[#FFF4EA]/95 px-2 py-1 shadow-[0_0_16px_rgba(255,130,57,0.14)] hover:border-[#FF8239]/75 hover:shadow-[0_0_22px_rgba(255,130,57,0.35)]'
          : 'hover:drop-shadow-[0_0_12px_rgba(255,130,57,0.45)]'
      } ${className}`}
    >
      <img
        src={VVIT_LOGO_SRC}
        alt="VVIT University Official Logo"
        className={`w-auto object-contain select-none ${imgClassName}`}
        draggable={false}
      />
    </motion.div>
  );
}

export function DualOfficialLogos({
  vviscClass = 'h-11',
  vvitClass = 'h-10',
  separator = 'divider',
  className = '',
}: {
  vviscClass?: string;
  vvitClass?: string;
  separator?: 'divider' | 'times';
  className?: string;
}) {
  return (
    <div className={`inline-flex items-center justify-center gap-3.5 sm:gap-4 ${className}`}>
      <VviscLogo imgClassName={vviscClass} />
      {separator === 'times' ? (
        <span className="font-display text-lg font-bold text-[#FF8239] drop-shadow-[0_0_10px_rgba(255,130,57,0.65)]">
          ×
        </span>
      ) : (
        <span className="h-8 w-px bg-[rgba(255,130,57,0.35)]" aria-hidden="true" />
      )}
      <VvitLogo imgClassName={vvitClass} />
    </div>
  );
}
