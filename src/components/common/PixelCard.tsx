import React from 'react';

interface PixelCardProps {
  children: React.ReactNode;
  className?: string;
  glow?: 'none' | 'green' | 'purple' | 'pink' | 'orange';
}

export function PixelCard({ children, className = '', glow = 'none' }: PixelCardProps) {
  const glowClass =
    glow !== 'none'
      ? 'cyber-card-glow'
      : 'hover:border-[#FF8239]/45';

  return (
    <div
      className={`cyber-card rounded-2xl p-6 transition-all duration-300 ${glowClass} ${className}`}
    >
      {/* Subtle Animated Corner Lighting */}
      <span className="pointer-events-none absolute left-3 top-3 h-2 w-2 border-l border-t border-[#FF8239]/60" />
      <span className="pointer-events-none absolute right-3 top-3 h-2 w-2 border-r border-t border-[#FF8239]/60" />
      <span className="pointer-events-none absolute bottom-3 left-3 h-2 w-2 border-b border-l border-[#FF8239]/60" />
      <span className="pointer-events-none absolute bottom-3 right-3 h-2 w-2 border-b border-r border-[#FF8239]/60" />
      {children}
    </div>
  );
}
