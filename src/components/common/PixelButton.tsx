import React from 'react';
import { motion } from 'framer-motion';

interface PixelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline-green' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export function PixelButton({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  disabled,
  ...rest
}: PixelButtonProps) {
  const variants: Record<string, string> = {
    primary:
      'bg-gradient-to-r from-[#FFC59C] via-[#FF8239] to-[#FF5817] text-[#1A0B03] border border-[#FFAB69]/60 font-extrabold shadow-[0_6px_26px_rgba(255,112,28,0.34)] hover:shadow-[0_0_28px_rgba(255,130,57,0.55)]',
    secondary:
      'bg-[#191512]/90 text-[#FFF4EA] border border-[#FF8239]/50 shadow-[0_4px_20px_rgba(0,0,0,0.45)] hover:border-[#FF8239] hover:bg-[#241C17] hover:shadow-[0_0_22px_rgba(255,130,57,0.3)] font-semibold',
    'outline-green':
      'bg-[#100D0B] text-[#FFAB69] border border-[#FF8239] shadow-[0_4px_16px_rgba(255,130,57,0.16)] hover:bg-[#FF8239]/15 hover:text-[#FFF4EA] hover:shadow-[0_0_20px_rgba(255,130,57,0.35)] font-semibold',
    danger:
      'bg-[#FF5757]/15 text-[#FF5757] border border-[#FF5757]/70 hover:bg-[#FF5757] hover:text-[#09090A] font-semibold',
    ghost:
      'bg-transparent text-[#C8BDB5] border border-[rgba(255,130,57,0.25)] hover:border-[#FF8239] hover:text-[#FFF4EA] font-medium',
  };

  const sizes: Record<string, string> = {
    sm: 'px-4 py-2 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-base',
  };

  return (
    <motion.button
      whileHover={disabled ? undefined : { y: -2 }}
      whileTap={disabled ? undefined : { y: 1, scale: 0.98 }}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2.5 rounded-xl font-sans tracking-wide transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-45 ${variants[variant]} ${sizes[size]} ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      {children}
    </motion.button>
  );
}
