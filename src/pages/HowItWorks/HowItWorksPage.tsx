import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { CheckCircle2, Compass, KeyRound, Laptop, Play, ShieldCheck, Trophy } from 'lucide-react';
import { PixelButton } from '../../components/common/PixelButton';
import { CompanionBugBotIcon } from '../../components/three/BugBotBadge';
import { LazyShowcase3D } from '../../components/three/LazyShowcase3D';
import { useEvent } from '../../context/EventContext';

gsap.registerPlugin(ScrollTrigger);

const ROUNDS_DATA = [
  {
    num: '01',
    badge: 'ROUND 01 — DECODE THE MAP',
    title: 'Decode the Map',
    copy: 'Every treasure hunt begins with a mystery. Solve a logical puzzle to uncover the hidden number that reveals the location of the bug in the final program.',
    highlights: [
      'Logical reasoning',
      'Number puzzle',
      'Hidden clue discovery',
      'First treasure key',
    ],
    reward: 'Reward: Hidden Line Number',
    align: 'text-left' as const,
    scene: 'round-1' as const,
  },
  {
    num: '02',
    badge: 'ROUND 02 — DISCOVER THE SECRET KEY',
    title: 'Discover the Secret Key',
    copy: 'Decode a programming riddle to discover the missing concept. The key you collect will help you understand how to repair the hidden bug in the final program.',
    highlights: [
      'Programming knowledge',
      'Concept identification',
      'Operator discovery',
      'Second treasure key',
    ],
    reward: 'Reward: Programming Concept',
    align: 'image-left' as const,
    scene: 'round-2' as const,
  },
  {
    num: '03',
    badge: 'ROUND 03 — UNLOCK THE VAULT',
    title: 'Unlock the Vault',
    copy: 'Combine both clues to locate and repair the errors inside the final program. Execute your corrected code and discover the secret treasure word before time runs out.',
    highlights: [
      'Code debugging',
      'Error identification',
      'Program execution',
      'Secret output discovery',
    ],
    reward: 'Reward: Final Treasure',
    align: 'text-left' as const,
    scene: 'round-3' as const,
  },
];

export function HowItWorksPage() {
  const { settings } = useEvent();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trailRef = useRef<HTMLDivElement | null>(null);
  const travelBotRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = prefersReduced
      ? null
      : new Lenis({
          duration: 1.05,
          smoothWheel: true,
        });

    let rafId = 0;
    if (lenis) {
      const raf = (time: number) => {
        lenis.raf(time);
        ScrollTrigger.update();
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => setScrollProgress(Math.round(self.progress * 100)),
      });

      if (prefersReduced) return;

      // Smoothly move the miniature animated bug bot along the dotted trail across Rounds 1 -> 2 -> 3
      if (trailRef.current && travelBotRef.current) {
        gsap.fromTo(
          travelBotRef.current,
          { yPercent: 0 },
          {
            yPercent: 90,
            ease: 'none',
            scrollTrigger: {
              trigger: trailRef.current,
              start: 'top 55%',
              end: 'bottom 65%',
              scrub: 0.4,
            },
          },
        );
      }

      ROUNDS_DATA.forEach((round, index) => {
        const cardSelector = `.zigzag-card-${index}`;
        const textSelector = `.zigzag-text-${index}`;
        const artSelector = `.zigzag-art-${index}`;

        const textFromX = round.align === 'text-left' ? -64 : 64;
        const artFromX = round.align === 'text-left' ? 64 : -64;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: cardSelector,
            start: 'top 80%',
            end: 'bottom 20%',
            toggleActions: 'play reverse play reverse',
          },
        });

        tl.fromTo(
          cardSelector,
          { opacity: 0.15, scale: 0.9 },
          { opacity: 1, scale: 1, duration: 0.55, ease: 'power3.out' },
          0,
        )
          .fromTo(
            textSelector,
            { x: textFromX, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.65, ease: 'power3.out' },
            0.06,
          )
          .fromTo(
            artSelector,
            { x: artFromX, scale: 0.9, rotationY: round.align === 'text-left' ? 12 : -12, opacity: 0 },
            { x: 0, scale: 1, rotationY: 0, opacity: 1, duration: 0.7, ease: 'power3.out' },
            0.06,
          );
      });
    }, containerRef);

    return () => {
      ctx.revert();
      if (rafId) cancelAnimationFrame(rafId);
      lenis?.destroy();
    };
  }, []);

  return (
    <div ref={containerRef} className="relative min-h-screen py-14">
      {/* Scroll Progress Marker */}
      <div className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-2 rounded-2xl border border-[rgba(255,130,57,0.3)] bg-[#191512]/90 p-2.5 backdrop-blur-md xl:flex">
        <span className="font-display text-[10px] font-bold text-[#FF8239]">{scrollProgress}%</span>
        <div className="relative h-32 w-1.5 overflow-hidden rounded-full bg-[#09090A]">
          <div
            className="w-full rounded-full bg-gradient-to-b from-[#FFAB69] to-[#FF5817] transition-all duration-100"
            style={{ height: `${scrollProgress}%` }}
          />
        </div>
        <Compass className="h-3.5 w-3.5 text-[#FFAB69]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Intro Header */}
        <div className="mx-auto mb-16 max-w-3xl space-y-4 text-center">
          <span className="inline-block rounded-full border border-[#FF8239]/40 bg-[#FF8239]/10 px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FFAB69]">
            THREE ROUNDS. TWO CLUES. ONE FINAL CHALLENGE.
          </span>
          <h1 className="font-display text-3xl font-black uppercase tracking-tight text-[#FFF4EA] sm:text-5xl">
            How the <span className="text-gradient-orange">Treasure Hunt</span> Works
          </h1>
          <p className="text-base text-[#C8BDB5] sm:text-lg">
            Follow the glowing orange trail through three interconnected 3D levels. Every round
            hands you a real clue required to crack the final debugging challenge.
          </p>
        </div>

        {/* Continuous Dotted Trail + Synchronized Travelling Bug Bot */}
        <div ref={trailRef} className="relative space-y-12">
          <div className="pointer-events-none absolute bottom-12 left-1/2 top-12 hidden -translate-x-1/2 lg:block">
            <div className="h-full border-l-2 border-dotted border-[#FF8239]/55" />
            <div
              ref={travelBotRef}
              className="absolute -left-5 top-0 h-full"
            >
              <div className="sticky top-1/2 rounded-full border border-[#FF8239]/60 bg-[#191512]/95 p-1 shadow-[0_0_22px_rgba(255,130,57,0.45)]">
                <CompanionBugBotIcon className="h-8 w-8" />
              </div>
            </div>
          </div>

          {ROUNDS_DATA.map((round, idx) => {
            const isTextLeft = round.align === 'text-left';

            return (
              <div key={round.num} className="relative z-10">
                <section
                  className={`zigzag-card-${idx} cyber-card group relative flex min-h-[520px] flex-col overflow-hidden rounded-3xl transition-all duration-300 hover:border-[#FF8239]/70 hover:shadow-[0_0_38px_rgba(255,130,57,0.2)] lg:min-h-[66vh] lg:flex-row lg:items-center`}
                >
                  {/* Text Half (50% desktop; below 3D scene on mobile) */}
                  <div
                    className={`zigzag-text-${idx} order-2 flex w-full flex-col justify-center space-y-5 p-6 sm:p-10 lg:w-1/2 lg:p-12 ${
                      isTextLeft ? 'lg:order-1' : 'lg:order-2'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-gradient-orange font-display text-3xl font-black sm:text-4xl">
                        {round.num}
                      </span>
                      <span className="rounded-full border border-[rgba(255,130,57,0.3)] bg-[#100D0B] px-3.5 py-1 font-mono text-xs font-semibold text-[#FFAB69]">
                        {round.badge}
                      </span>
                    </div>

                    <h2 className="font-display text-2xl font-bold text-[#FFF4EA] sm:text-4xl">
                      {round.title}
                    </h2>

                    <p className="text-base leading-relaxed text-[#C8BDB5] sm:text-lg">
                      {round.copy}
                    </p>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {round.highlights.map((item) => (
                        <div
                          key={item}
                          className="flex items-center gap-2 rounded-xl border border-[rgba(255,130,57,0.22)] bg-[#100D0B]/90 px-3.5 py-2 text-sm text-[#FFF4EA]"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF8239]" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>

                    <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#FF8239]/55 bg-[#FF8239]/12 px-4 py-2 font-mono text-sm font-semibold text-[#FFAB69] shadow-[0_0_18px_rgba(255,130,57,0.16)]">
                      {idx === 0 ? (
                        <Compass className="h-4 w-4 text-[#FF8239]" />
                      ) : idx === 1 ? (
                        <KeyRound className="h-4 w-4 text-[#FF8239]" />
                      ) : (
                        <Trophy className="h-4 w-4 text-[#FF8239]" />
                      )}
                      <span>{round.reward}</span>
                    </div>
                  </div>

                  {/* 3D Illustration Half (50% desktop; above text on mobile) */}
                  <div
                    className={`zigzag-art-${idx} order-1 flex h-[340px] w-full items-center justify-center bg-[#100D0B]/75 p-4 lg:h-[66vh] lg:w-1/2 lg:p-8 ${
                      isTextLeft ? 'lg:order-2' : 'lg:order-1'
                    }`}
                  >
                    <LazyShowcase3D variant={round.scene} />
                  </div>
                </section>
              </div>
            );
          })}
        </div>

        {/* Before You Start Checklist */}
        <section className="cyber-card cyber-card-glow mt-16 rounded-3xl p-8">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <div className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-[#FF8239]">
                <ShieldCheck className="h-5 w-5" />
                <span>BEFORE YOU START</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#FFF4EA]">Pre-Hunt Checklist</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  { icon: Laptop, text: 'Use a charged laptop for the best coding experience' },
                  { icon: Compass, text: 'Keep your Roll Number & Email ready for registration' },
                  { icon: KeyRound, text: `Complete all 3 rounds within ${settings?.duration_minutes ?? 15} minutes` },
                  { icon: Trophy, text: 'Remember: Clue 1 + Clue 2 solve Round 3 together' },
                ].map((c, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-sm text-[#C8BDB5]">
                    <c.icon className="h-4 w-4 shrink-0 text-[#FF8239]" />
                    <span>{c.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-start lg:col-span-4 lg:justify-end">
              <Link to="/register">
                <PixelButton variant="primary" size="lg">
                  <Play className="h-4 w-4 fill-current" />
                  <span>Start Treasure Hunt</span>
                </PixelButton>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
