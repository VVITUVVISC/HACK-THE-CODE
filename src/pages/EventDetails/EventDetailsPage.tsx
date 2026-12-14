import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  ChevronDown,
  Clock,
  Code2,
  Laptop,
  Layers,
  MapPin,
  Play,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { VviscLogo, VvitLogo } from '../../components/common/OfficialLogos';
import { SingleAttemptWarningBanner } from '../../components/competition/SubmitConfirmModal';
import { PixelButton } from '../../components/common/PixelButton';
import { PixelCard } from '../../components/common/PixelCard';
import { LazyShowcase3D } from '../../components/three/LazyShowcase3D';
import { useEvent } from '../../context/EventContext';
import { formatEventDateIST } from '../../utils/formatters';

export function EventDetailsPage() {
  const { event, settings } = useEvent();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const infoCards = [
    { icon: Calendar, label: 'Event Date', value: formatEventDateIST(event?.event_date ?? '2026-12-15') },
    { icon: Clock, label: 'Event Timing', value: `${event?.event_time ?? '10:00 AM IST'} (IST)` },
    { icon: MapPin, label: 'Venue', value: event?.venue ?? 'VVIT Innovation & Coding Lab' },
    { icon: Clock, label: 'Competition Duration', value: `${settings?.duration_minutes ?? 15} Minutes` },
    { icon: Layers, label: 'Rounds', value: '3 Interconnected Rounds' },
    { icon: Users, label: 'Participation Mode', value: event?.participation_mode ?? 'Individual' },
    { icon: Laptop, label: 'Required Equipment', value: event?.required_equipment ?? 'Bring your own laptop (BYOL)' },
    { icon: Code2, label: 'Language', value: event?.programming_language ?? 'Python 3' },
  ];

  const rules = settings?.rules_json ?? [];
  const faqs = settings?.faqs_json ?? [];

  return (
    <div className="min-h-screen py-14">
      <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
        {/* Two-Column Cinematic Header + 3D Scene */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6 lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FF8239]/35 bg-[#FF8239]/10 px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FFAB69]">
              <span className="h-2 w-2 rounded-full bg-[#FF8239]" />
              {event?.organization && event.organization !== 'VVIT Council' ? event.organization : 'VVISC'} &bull; {event?.category ?? 'Intramurals — Technical Event'}
            </span>

            <h1 className="font-display text-4xl font-black uppercase leading-tight tracking-tight text-[#FFF4EA] sm:text-5xl lg:text-6xl">
              ENTER THE <span className="text-gradient-orange">ARENA</span>
            </h1>

            <p className="font-display text-sm font-semibold uppercase tracking-wider text-[#FFAB69] sm:text-base">
              Three interconnected challenges. Two hidden clues. One final coding mission.
            </p>

            <p className="text-base leading-relaxed text-[#C8BDB5] sm:text-lg">
              {event?.description ??
                'Hack the Code is an exciting technical competition that combines logical reasoning, problem-solving, programming knowledge and debugging skills. Participants must navigate through three interconnected challenges, collecting clues that will help them unlock the final coding challenge.'}
            </p>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {infoCards.slice(0, 4).map((card, idx) => (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <PixelCard className="group p-4 hover:-translate-y-1">
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#FFAB69]">
                      <card.icon className="h-4 w-4 text-[#FF8239] drop-shadow-[0_0_8px_rgba(255,130,57,0.65)]" />
                      <span>{card.label}</span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-[#FFF4EA]">{card.value}</p>
                  </PixelCard>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5"
          >
            <PixelCard glow="orange" className="h-[380px] p-2 sm:h-[440px]">
              <LazyShowcase3D variant="event-arena" />
            </PixelCard>
          </motion.div>
        </div>

        {/* Organized By Section with Official Logos */}
        <motion.section
          aria-label="Organized By"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.15 }}
        >
          <PixelCard glow="orange" className="space-y-6 p-8 text-center">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-[#FF8239]">
              ORGANIZED BY
            </p>

            <div className="mx-auto grid max-w-3xl grid-cols-1 items-center gap-6 sm:grid-cols-3">
              {/* Left: VVISC Council */}
              <div className="flex flex-col items-center gap-3">
                <VviscLogo imgClassName="h-20" withFrame={true} className="p-2.5" />
                <span className="font-display text-sm font-bold uppercase tracking-wider text-[#FFF4EA]">
                  VVISC
                </span>
              </div>

              {/* Center: Glowing × */}
              <div className="flex items-center justify-center">
                <span className="font-display text-4xl font-black text-[#FF8239] drop-shadow-[0_0_18px_rgba(255,130,57,0.65)]">
                  ×
                </span>
              </div>

              {/* Right: VVIT University */}
              <div className="flex flex-col items-center gap-3">
                <VvitLogo imgClassName="h-16" className="px-3.5 py-2" />
                <span className="font-display text-sm font-bold uppercase tracking-wider text-[#FFF4EA]">
                  VVIT University
                </span>
              </div>
            </div>

            <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[#C8BDB5] sm:text-base">
              Hack the Code is a technical event organized by VVISC as part of the VVIT University
              Intramurals, encouraging students to explore programming, logical reasoning and
              problem-solving through an interactive digital treasure hunt.
            </p>
          </PixelCard>
        </motion.section>

        {/* Remaining Info Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {infoCards.slice(4).map((card, idx) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
            >
              <PixelCard className="h-full p-5 hover:-translate-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FFAB69]">
                  <card.icon className="h-4 w-4 text-[#FF8239]" />
                  <span>{card.label}</span>
                </div>
                <p className="mt-3 text-base font-bold text-[#FFF4EA]">{card.value}</p>
              </PixelCard>
            </motion.div>
          ))}
        </div>

        {/* Participation Rules & Regulations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <PixelCard glow="orange" className="space-y-5">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-6 w-6 text-[#FF8239]" />
              <h2 className="font-display text-lg font-bold uppercase tracking-wide text-[#FFF4EA]">
                Participation Rules &amp; Scoring
              </h2>
            </div>
            <SingleAttemptWarningBanner />
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {rules.map((rule, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-xl border border-[rgba(255,130,57,0.2)] bg-[#100D0B] p-3.5 text-sm text-[#C8BDB5]"
                >
                  <span className="font-display text-xs font-bold text-[#FF8239]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{rule}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-4 border-t border-[rgba(255,130,57,0.2)] pt-4 font-mono text-xs text-[#C8BDB5]">
              <span>
                Scoring: R1 ({settings?.round1_points ?? 20} pts) + R2 ({settings?.round2_points ?? 30} pts) + R3 (
                {settings?.round3_points ?? 50} pts)
              </span>
              <span>&bull;</span>
              <span>Hint Penalty: -{settings?.hint_penalty ?? 10} pts</span>
              <span>&bull;</span>
              <span>Incorrect Attempt: -{settings?.incorrect_penalty ?? 2} pts</span>
              <span>&bull;</span>
              <span>Max Attempts: {settings?.max_attempts ?? 1}</span>
            </div>
          </PixelCard>
        </motion.div>

        {/* Animated FAQ Accordion */}
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#FFAB69]">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="cyber-card overflow-hidden rounded-2xl transition-colors hover:border-[#FF8239]/50"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-semibold text-[#FFF4EA] transition-colors hover:text-[#FFAB69]"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#FF8239] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-[rgba(255,130,57,0.2)] px-6 py-4 text-sm leading-relaxed text-[#C8BDB5]">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA */}
        <PixelCard glow="orange" className="flex flex-col items-center justify-center gap-4 p-8 text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#FF8239]">
            READY TO CRACK THE CODE?
          </p>
          <h3 className="font-display text-2xl font-bold text-[#FFF4EA]">
            Bring your laptop and enter the arena.
          </h3>
          <Link to="/register">
            <PixelButton variant="primary" size="lg">
              <Play className="h-4 w-4 fill-current" />
              <span>Start Hunt</span>
            </PixelButton>
          </Link>
        </PixelCard>
      </div>
    </div>
  );
}
