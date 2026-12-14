import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  Clock,
  Laptop,
  Layers,
  Play,
  Terminal,
  Trophy,
} from 'lucide-react';
import { PixelButton } from '../../components/common/PixelButton';
import { PixelCard } from '../../components/common/PixelCard';
import { Hero3DCanvas } from '../../components/three/Hero3DCanvas';
import { useEvent } from '../../context/EventContext';
import { formatEventDateIST } from '../../utils/formatters';

function useIsDesktopHero() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

export function HomePage() {
  const { event, settings } = useEvent();
  const navigate = useNavigate();
  const isDesktop = useIsDesktopHero();

  const eventDateText = formatEventDateIST(event?.event_date ?? '2026-12-15');
  const durationMins = settings?.duration_minutes ?? 15;

  const metaCards = [
    { icon: Calendar, label: 'Event Date', value: eventDateText },
    { icon: Clock, label: 'Duration', value: `${durationMins} Minutes` },
    { icon: Laptop, label: 'Equipment', value: 'Bring Your Laptop' },
    { icon: Layers, label: 'Format', value: '3 Linked Rounds' },
  ];

  return (
    <div className="relative overflow-hidden bg-[#09090A] text-[#FFF4EA]">
      {/* Full-Screen 3D Hero Section */}
      <section className="arena-atmosphere relative flex min-h-[calc(100vh-5.2rem)] items-center py-6 md:py-12">
        {/* Background 3D Canvas on >=768px (Preserves approved desktop hero layout) */}
        {isDesktop && (
          <div className="pointer-events-auto absolute inset-0 z-0">
            <Hero3DCanvas />
          </div>
        )}

        {/* Mobile Strict Vertical Layout (<768px) — zero overlap */}
        {!isDesktop && (
          <div className="relative z-10 mx-auto flex w-full max-w-xl flex-col gap-5 px-5 py-2">
            {/* 3-4: VVISC × VVIT UNIVERSITY + PRESENTS */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="space-y-1.5"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FFAC72]/35 bg-[#FF9657]/10 px-3.5 py-1.5 font-display text-[10px] font-bold uppercase tracking-[0.2em] text-[#FFAB69]">
                <span className="h-2 w-2 rounded-full bg-[#FF8239] shadow-[0_0_12px_#FF8239]" />
                <span>VVISC × VVIT UNIVERSITY</span>
              </div>
              <p className="pl-1 font-mono text-[11px] font-semibold uppercase tracking-[0.32em] text-[#C8BDB5]">
                PRESENTS
              </p>
            </motion.div>

            {/* 5: HACK THE CODE Heading with responsive clamp */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06 }}
            >
              <h1
                className="font-display font-black uppercase leading-[0.95] tracking-tight"
                style={{
                  fontSize: 'clamp(38px, 10vw, 64px)',
                  transform: 'skew(-7deg)',
                  filter: 'drop-shadow(0 6px 20px rgba(255, 116, 40, 0.22))',
                }}
              >
                <span className="block text-[#FFF4EA]">HACK THE</span>
                <span className="text-gradient-orange block pr-2">CODE</span>
              </h1>
            </motion.div>

            {/* 6-7: Main Tagline + Supporting Description */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12 }}
              className="space-y-2.5"
            >
              <p className="text-lg font-semibold leading-snug text-[#FFAB69]">
                &ldquo;Find the clues. Crack the code. Unlock the treasure.&rdquo;
              </p>
              <p className="text-[15px] leading-relaxed text-[#C8BDB5]">
                Enter a digital treasure hunt where logic meets programming. Collect hidden clues,
                solve challenges and debug the final program to unlock the vault.
              </p>
            </motion.div>

            {/* 8-10: Action Buttons (min 48px height, >= 12px gap) */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18 }}
              className="flex flex-col gap-3"
            >
              <PixelButton
                variant="primary"
                size="lg"
                className="min-h-[48px] w-full justify-center"
                onClick={() => navigate('/register')}
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Start Treasure Hunt</span>
              </PixelButton>

              <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
                <Link to="/how-it-works" className="block">
                  <PixelButton
                    variant="secondary"
                    size="lg"
                    className="min-h-[48px] w-full justify-center"
                  >
                    <span>How It Works</span>
                    <ArrowRight className="h-4 w-4 text-[#FF8239]" />
                  </PixelButton>
                </Link>

                <Link to="/leaderboard" className="block">
                  <PixelButton
                    variant="secondary"
                    size="lg"
                    className="min-h-[48px] w-full justify-center"
                  >
                    <Trophy className="h-4 w-4 text-[#FF8239]" />
                    <span>Leaderboard</span>
                  </PixelButton>
                </Link>
              </div>
            </motion.div>

            {/* 11: Dedicated 3D Robot Animation Section */}
            <div
              className="relative w-full overflow-hidden rounded-2xl border border-[#FF8239]/25 bg-[#09090A]/80 shadow-[0_0_32px_rgba(255,130,57,0.12)]"
              style={{ height: 'clamp(320px, 90vw, 480px)' }}
            >
              <Hero3DCanvas />
            </div>

            {/* 12: Robot Speech Bubble Placed BELOW the Robot */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.45 }}
              className="relative mx-auto w-full max-w-sm rounded-2xl border border-[#E1D2C4]/35 bg-gradient-to-br from-[#27272A]/95 to-[#191512]/95 px-5 py-3 text-center text-sm font-semibold text-[#FFF4EA] shadow-[0_0_26px_rgba(255,120,34,0.16)]"
            >
              <span
                className="absolute -top-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border-l border-t border-[#E1D2C4]/35 bg-[#241E1B]"
                aria-hidden="true"
              />
              Three rounds. Two clues. One final challenge.
              <span className="text-[#FF8239]"> |</span>
            </motion.div>

            {/* 13: Event Information Cards in 2x2 Grid */}
            <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
              {metaCards.map((item) => (
                <div
                  key={item.label}
                  className="flex min-h-[76px] flex-col justify-between rounded-xl border border-[rgba(255,130,57,0.28)] bg-[#191512]/90 px-3.5 py-3 shadow-[inset_0_1px_0_rgba(255,171,105,0.08)]"
                >
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#FFAB69]">
                    <item.icon className="h-3.5 w-3.5 shrink-0 text-[#FF8239]" />
                    <span>{item.label}</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#FFF4EA]">{item.value}</p>
                </div>
              ))}
            </div>

            {/* 14: Scroll Indicator */}
            <div className="flex flex-col items-center gap-1 pt-2 text-[#FFAB69]/80">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em]">
                Scroll to Explore
              </span>
              <ChevronDown className="h-4 w-4 animate-bounce text-[#FF8239]" />
            </div>
          </div>
        )}

        {/* Left Hero Typography + Right Speech Bubble Overlay on >=768px (Preserved Desktop Hero) */}
        {isDesktop && (
          <div className="pointer-events-none relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 md:grid-cols-12 lg:px-8">
            {/* Left Content */}
            <div className="pointer-events-auto space-y-5 md:col-span-6">
              {/* Institutional Presenter Header */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="space-y-1.5"
              >
                <div className="inline-flex items-center gap-2.5 rounded-full border border-[#FFAC72]/35 bg-[#FF9657]/10 px-4 py-1.5 font-display text-[11px] font-bold uppercase tracking-[0.22em] text-[#FFAB69]">
                  <span className="h-2 w-2 rounded-full bg-[#FF8239] shadow-[0_0_12px_#FF8239]" />
                  <span>VVISC × VVIT UNIVERSITY</span>
                </div>
                <p className="pl-1 font-mono text-[11px] font-semibold uppercase tracking-[0.34em] text-[#C8BDB5]">
                  PRESENTS
                </p>
              </motion.div>

              {/* Skewed Metallic Orbitron Hero Title */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08 }}
              >
                <h1
                  className="font-display text-5xl font-black uppercase leading-[0.94] tracking-tight sm:text-6xl xl:text-[5.5rem]"
                  style={{
                    transform: 'skew(-9deg)',
                    filter: 'drop-shadow(0 6px 24px rgba(255, 116, 40, 0.2))',
                  }}
                >
                  <span className="block text-[#FFF4EA]">HACK THE</span>
                  <span className="text-gradient-orange block pr-2">CODE</span>
                </h1>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.18 }}
                className="space-y-2.5"
              >
                <p className="text-xl font-semibold text-[#FFAB69] sm:text-2xl">
                  &ldquo;Find the clues. Crack the code. Unlock the treasure.&rdquo;
                </p>
                <p className="max-w-lg text-sm leading-relaxed text-[#C8BDB5] sm:text-base">
                  Step into a 3D digital treasure hunt where logic meets programming. Solve
                  mysterious puzzles, collect hidden clues, and debug the final program to unlock the
                  vault.
                </p>
              </motion.div>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.26 }}
                className="flex flex-wrap items-center gap-3.5 pt-1"
              >
                <PixelButton variant="primary" size="lg" onClick={() => navigate('/register')}>
                  <Play className="h-4 w-4 fill-current" />
                  <span>Start Treasure Hunt</span>
                </PixelButton>

                <Link to="/how-it-works">
                  <PixelButton variant="secondary" size="lg">
                    <span>How It Works</span>
                    <ArrowRight className="h-4 w-4 text-[#FF8239]" />
                  </PixelButton>
                </Link>

                <Link
                  to="/leaderboard"
                  className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-semibold text-[#FFAB69] transition-colors hover:text-[#FF8239]"
                >
                  <Trophy className="h-3.5 w-3.5" />
                  <span>Leaderboard</span>
                </Link>
              </motion.div>

              {/* Event Meta Strip */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.34 }}
                className="grid grid-cols-2 gap-3 pt-2 lg:grid-cols-4"
              >
                {metaCards.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-[rgba(255,130,57,0.25)] bg-[#191512]/80 px-3 py-2.5 backdrop-blur-md"
                  >
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#FFAB69]">
                      <item.icon className="h-3.5 w-3.5 text-[#FF8239]" />
                      <span>{item.label}</span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#FFF4EA]">{item.value}</p>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right Side Space for 3D Robot + Speech Bubble */}
            <div className="relative flex min-h-[420px] flex-col items-center justify-start md:col-span-6 lg:min-h-[480px]">
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4, duration: 0.5, type: 'spring' }}
                className="relative mt-2 rounded-2xl border border-[#E1D2C4]/35 bg-gradient-to-br from-[#27272A]/90 to-[#191512]/90 px-5 py-3 text-center text-sm font-semibold text-[#FFF4EA] shadow-[0_0_30px_rgba(255,120,34,0.16)] backdrop-blur-md lg:ml-12"
              >
                Three rounds. Two clues. One final challenge.
                <span className="text-[#FF8239]"> |</span>
                <span className="absolute -bottom-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border-b border-r border-[#E1D2C4]/35 bg-[#1D1916]" />
              </motion.div>
            </div>
          </div>
        )}
      </section>

      {/* Secondary Quest Overview Section */}
      <section className="relative z-10 border-t border-[rgba(255,130,57,0.22)] bg-[#100D0B] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#FF8239]">
                THE CHAIN OF CLUES
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#FFF4EA] sm:text-3xl">
                Every Clue Unlocks the Final Bug
              </h2>
            </div>
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#FFAB69] transition-colors hover:text-[#FF8239]"
            >
              <span>Explore Full Quest Flow</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                round: 'ROUND 01',
                title: 'Decode the Map',
                pts: `${settings?.round1_points ?? 20} PTS`,
                desc: 'Solve a logic puzzle to uncover the exact line number hiding the bug.',
              },
              {
                round: 'ROUND 02',
                title: 'Discover the Key',
                pts: `${settings?.round2_points ?? 30} PTS`,
                desc: 'Crack a programming riddle to reveal both the operator and remainder or concept needed.',
              },
              {
                round: 'ROUND 03',
                title: 'Unlock the Vault',
                pts: `${settings?.round3_points ?? 50} PTS`,
                desc: 'Combine Clue 1 + Clue 2 to debug live C, Java, or Python code and extract the treasure word.',
              },
            ].map((card, i) => (
              <PixelCard key={card.round} glow={i === 2 ? 'orange' : 'none'} className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-bold text-[#FF8239]">{card.round}</span>
                    <span className="rounded-full border border-[rgba(255,130,57,0.3)] bg-[#09090A] px-2.5 py-0.5 font-mono text-xs text-[#FFAB69]">
                      {card.pts}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-bold text-[#FFF4EA]">{card.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#C8BDB5]">{card.desc}</p>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs text-[#FF9959]">
                  <Terminal className="h-3.5 w-3.5" />
                  <span>Single-attempt elimination rule</span>
                </div>
              </PixelCard>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
