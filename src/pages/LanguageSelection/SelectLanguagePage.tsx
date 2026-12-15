import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Code2, Lock } from 'lucide-react';
import { CLogo, JavaLogo, PythonLogo } from '../../components/common/LanguageLogos';
import { DualOfficialLogos } from '../../components/common/OfficialLogos';
import { PixelButton } from '../../components/common/PixelButton';
import { PixelCard } from '../../components/common/PixelCard';
import { useEvent } from '../../context/EventContext';
import { useParticipant } from '../../context/ParticipantContext';
import { apiClient } from '../../services/apiClient';
import type { CompetitionLanguage } from '../../types';

interface LanguageOption {
  id: CompetitionLanguage;
  name: string;
  shortName: string;
  accentBorder: string;
  accentGlow: string;
  badgeText: string;
  description: string;
  buttonLabel: string;
}

const LANGUAGE_CARDS: LanguageOption[] = [
  {
    id: 'c',
    name: 'C Programming',
    shortName: 'C',
    accentBorder: 'border-sky-400/45',
    accentGlow: 'shadow-[0_0_28px_rgba(56,189,248,0.18)]',
    badgeText: 'SYSTEMS & POINTERS',
    description:
      'Test your understanding of logic, loops, arrays, operators and core programming fundamentals.',
    buttonLabel: 'Select C',
  },
  {
    id: 'java',
    name: 'Java',
    shortName: 'Java',
    accentBorder: 'border-orange-500/50',
    accentGlow: 'shadow-[0_0_28px_rgba(249,115,22,0.22)]',
    badgeText: 'JVM & CONTROL FLOW',
    description:
      'Challenge your knowledge of Java syntax, control flow, arrays, methods and programming logic.',
    buttonLabel: 'Select Java',
  },
  {
    id: 'python',
    name: 'Python',
    shortName: 'Python',
    accentBorder: 'border-amber-400/50',
    accentGlow: 'shadow-[0_0_28px_rgba(251,191,36,0.2)]',
    badgeText: 'IN-BROWSER SANDBOX',
    description:
      'Solve challenges involving Python logic, loops, lists, operators and problem-solving.',
    buttonLabel: 'Select Python',
  },
];

function LanguageIcon({ lang }: { lang: CompetitionLanguage }) {
  if (lang === 'c') return <CLogo className="h-12 w-12 md:h-16 md:w-16" />;
  if (lang === 'java') return <JavaLogo className="h-12 w-12 md:h-16 md:w-16" />;
  return <PythonLogo className="h-12 w-12 md:h-16 md:w-16" />;
}

export function SelectLanguagePage() {
  const { settings } = useEvent();
  const { state, loading, refreshState } = useParticipant();
  const navigate = useNavigate();

  const [selected, setSelected] = useState<CompetitionLanguage | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const enabledLanguages = settings?.enabled_languages ?? ['c', 'java', 'python'];

  useEffect(() => {
    if (loading) return;
    if (!state?.participant) {
      navigate('/register', { replace: true });
      return;
    }
    if (state.attempt?.status === 'in_progress') {
      navigate(`/hunt/round-${state.attempt.current_round}`, { replace: true });
      return;
    }
    if (state.attempt?.status === 'completed') {
      navigate('/hunt/congratulations', { replace: true });
      return;
    }
    if (
      state.attempt?.status === 'time_expired' ||
      state.attempt?.status === 'eliminated' ||
      state.attempt?.status === 'disqualified'
    ) {
      navigate('/result', { replace: true });
      return;
    }
    if (!selected && state.participant.preferred_language) {
      setSelected(state.participant.preferred_language);
    }
  }, [loading, state, navigate, selected]);

  const handleConfirm = async () => {
    if (!selected) return;
    setError(null);
    setSaving(true);
    try {
      await apiClient.selectLanguage(selected);
      await refreshState();
      navigate('/instructions');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save selected language.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !state?.participant) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center font-display text-xs text-[#FFAB69]">
        LOADING LANGUAGE ARENA...
      </div>
    );
  }

  const selectedLabel = LANGUAGE_CARDS.find((l) => l.id === selected)?.shortName ?? null;

  return (
    <div className="min-h-[calc(100vh-8rem)] py-10 sm:py-14">
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Official Compact Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4 text-center"
        >
          <div className="flex justify-center">
            <DualOfficialLogos vviscClass="h-10 sm:h-12" vvitClass="h-9 sm:h-11" />
          </div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#FF8239]">
            STEP 02 &bull; {state.participant.participant_code}
          </p>
          <h1 className="font-display text-3xl font-black uppercase tracking-tight text-[#FFF4EA] sm:text-5xl">
            CHOOSE YOUR <span className="text-gradient-orange">LANGUAGE</span>
          </h1>
          <p className="mx-auto max-w-2xl text-[15px] leading-relaxed text-[#C8BDB5] sm:text-base">
            Select your preferred programming language to begin your treasure hunt. Your final
            debugging challenge will be presented in the selected language.
          </p>
        </motion.div>

        {/* Responsive Cards: Horizontal 3-column on desktop, Grid on tablet, Compact Horizontal Rows stacked on mobile */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {LANGUAGE_CARDS.map((card, idx) => {
            const isEnabled = enabledLanguages.includes(card.id);
            const isSelected = selected === card.id;
            const isDimmed = Boolean(selected && !isSelected);

            return (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: isDimmed ? 0.62 : 1, y: 0, scale: isSelected ? 1.02 : 1 }}
                whileHover={isEnabled ? { y: -4, rotateX: 2, rotateY: idx === 0 ? 2 : idx === 2 ? -2 : 0 } : undefined}
                transition={{ duration: 0.25, delay: idx * 0.08 }}
                style={{ perspective: 900 }}
              >
                <button
                  type="button"
                  disabled={!isEnabled}
                  onClick={() => isEnabled && setSelected(card.id)}
                  aria-pressed={isSelected}
                  className={`group relative flex w-full text-left transition-all duration-200 focus:outline-none ${
                    !isEnabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer'
                  }`}
                >
                  <PixelCard
                    glow={isSelected ? 'orange' : 'none'}
                    className={`w-full transition-all duration-200 ${
                      isSelected
                        ? 'border-[#FF8239] bg-gradient-to-br from-[#2B1F17] to-[#130E0C] shadow-[0_0_34px_rgba(255,130,57,0.28)]'
                        : `${card.accentBorder} hover:border-[#FF8239]/80 ${card.accentGlow}`
                    }`}
                  >
                    {/* Desktop Vertical Card Layout */}
                    <div className="hidden h-full flex-col justify-between gap-5 md:flex">
                      <div className="flex items-start justify-between">
                        <motion.div
                          animate={isSelected ? { y: [0, -5, 0] } : undefined}
                          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                          className="rounded-2xl border border-[rgba(255,130,57,0.28)] bg-[#09090A]/90 p-3.5"
                        >
                          <LanguageIcon lang={card.id} />
                        </motion.div>

                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full border transition-all ${
                            isSelected
                              ? 'border-[#FF8239] bg-[#FF8239] text-[#09090A] shadow-[0_0_16px_rgba(255,130,57,0.65)]'
                              : 'border-[rgba(255,130,57,0.3)] bg-[#09090A] text-transparent'
                          }`}
                        >
                          <Check className="h-4 w-4 stroke-[3]" />
                        </div>
                      </div>

                      <div>
                        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#FFAB69]">
                          {isEnabled ? card.badgeText : 'DISABLED BY ORGANIZER'}
                        </span>
                        <h2 className="mt-1 font-display text-xl font-bold text-[#FFF4EA]">{card.name}</h2>
                        <p className="mt-2 text-sm leading-relaxed text-[#C8BDB5]">{card.description}</p>
                      </div>

                      <div
                        className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 py-2 font-display text-xs font-bold uppercase tracking-wider transition-all ${
                          isSelected
                            ? 'border-[#FF8239] bg-gradient-to-r from-[#FF8239] to-[#FF5817] text-[#09090A]'
                            : 'border-[#FF8239]/40 bg-[#100D0B] text-[#FFAB69] group-hover:border-[#FF8239]'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="h-4 w-4" />
                            <span>Selected</span>
                          </>
                        ) : (
                          <span>{isEnabled ? card.buttonLabel : 'Unavailable'}</span>
                        )}
                      </div>
                    </div>

                    {/* Mobile Compact Horizontal Card Row (<768px) */}
                    <div className="flex min-h-[76px] items-center gap-3.5 md:hidden">
                      <div className="shrink-0 rounded-xl border border-[rgba(255,130,57,0.28)] bg-[#09090A] p-2.5">
                        <LanguageIcon lang={card.id} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h2 className="font-display text-base font-bold text-[#FFF4EA]">{card.name}</h2>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#C8BDB5]">
                          {isEnabled ? card.description : 'Temporarily disabled by organizers.'}
                        </p>
                      </div>
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                          isSelected
                            ? 'border-[#FF8239] bg-[#FF8239] text-[#09090A]'
                            : 'border-[rgba(255,130,57,0.35)] bg-[#09090A] text-transparent'
                        }`}
                      >
                        <Check className="h-4 w-4 stroke-[3]" />
                      </div>
                    </div>
                  </PixelCard>
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Confirmation Bar */}
        <PixelCard glow="orange" className="flex flex-col items-center justify-between gap-4 p-5 sm:flex-row sm:p-6">
          <div className="space-y-1 text-center sm:text-left">
            <div className="flex items-center justify-center gap-2 font-mono text-sm font-bold text-[#FFF4EA] sm:justify-start">
              <Code2 className="h-4 w-4 text-[#FF8239]" />
              <span>
                Selected Language:{' '}
                <span className="text-[#FFAB69]">{selectedLabel ?? 'None selected yet'}</span>
              </span>
            </div>
            <p className="flex items-center justify-center gap-1.5 text-xs text-[#C8BDB5] sm:justify-start">
              <Lock className="h-3.5 w-3.5 text-[#FF8239]" />
              <span>You can switch anytime before clicking Begin the Hunt, when it locks permanently.</span>
            </p>
          </div>

          <PixelButton
            variant="primary"
            size="lg"
            disabled={!selected || saving}
            onClick={handleConfirm}
            className="min-h-[48px] w-full justify-center sm:w-auto sm:min-w-[260px]"
          >
            <span>{saving ? 'Saving Selection...' : 'Confirm Language & Continue'}</span>
            <ArrowRight className="h-4 w-4" />
          </PixelButton>
        </PixelCard>

        {error && (
          <div className="rounded-xl border border-[#FF5757]/60 bg-[#FF5757]/12 p-3 text-center text-sm text-[#FF5757]">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
