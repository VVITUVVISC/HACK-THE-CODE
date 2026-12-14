import React, { Suspense } from 'react';
import type { ShowcaseVariant } from './SceneShowcase3D';

const LazyScene = React.lazy(() =>
  import('./SceneShowcase3D').then((m) => ({ default: m.SceneShowcase3D })),
);

export function RobotRingLoader({ label = 'LOADING 3D ARENA...' }: { label?: string }) {
  return (
    <div className="flex h-full min-h-[240px] w-full flex-col items-center justify-center gap-3">
      <div className="relative h-14 w-14">
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-[#FF8239]/25 border-t-[#FF8239]" />
        <div
          className="absolute inset-2 animate-spin rounded-full border-2 border-[#FFAB69]/20 border-b-[#FF5817]"
          style={{ animationDirection: 'reverse', animationDuration: '1.4s' }}
        />
        <div className="absolute inset-5 rounded-full bg-[#FF8239]/30 shadow-orange-glow" />
      </div>
      <span className="font-display text-[10px] tracking-widest text-[#FFAB69]">{label}</span>
    </div>
  );
}

export function LazyShowcase3D({
  variant,
  className = '',
}: {
  variant: ShowcaseVariant;
  className?: string;
}) {
  return (
    <Suspense fallback={<RobotRingLoader />}>
      <LazyScene variant={variant} className={className} />
    </Suspense>
  );
}
