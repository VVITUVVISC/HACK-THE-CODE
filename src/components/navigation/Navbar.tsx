import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, Menu, Play, Trophy, X } from 'lucide-react';
import { VviscLogo, VvitLogo } from '../common/OfficialLogos';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/event', label: 'Event Details' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/register', label: 'Start Hunt' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -64, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={`sticky top-0 z-50 border-b transition-all duration-200 ${
        scrolled
          ? 'border-[#FF8239]/35 bg-[#09090A]/88 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.65)]'
          : 'border-[rgba(255,130,57,0.22)] bg-[#09090A]/78 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:h-[84px] lg:gap-3 lg:px-8">
        {/* LEFT SIDE: Official VVISC Council Logo + Thin Separator + HACK THE CODE */}
        <Link to="/" className="group flex min-w-0 shrink-0 items-center gap-2 sm:gap-3 focus:outline-none">
          <VviscLogo imgClassName="h-[38px] sm:h-[42px] lg:h-[58px]" />
          <span className="hidden h-8 w-px bg-[rgba(255,130,57,0.3)] lg:block" aria-hidden="true" />
          <div className="hidden flex-col lg:flex">
            <span className="font-display text-sm font-black tracking-tight text-[#FFF4EA] transition-colors group-hover:text-[#FFAB69]">
              HACK THE <em className="not-italic text-[#FF8239]">CODE</em>
            </span>
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#C8BDB5]">
              VVISC
            </span>
          </div>
        </Link>

        {/* MOBILE CENTER: Compact HACK THE CODE branding when space permits */}
        <Link to="/" className="min-w-0 truncate text-center lg:hidden focus:outline-none">
          <span className="font-display text-xs font-black tracking-wider text-[#FFF4EA] min-[360px]:inline hidden sm:text-sm">
            HACK THE <em className="not-italic text-[#FF8239]">CODE</em>
          </span>
        </Link>

        {/* CENTER: Home, Event Details, How It Works, Start Hunt */}
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isStart = item.to === '/register';
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `group relative px-3.5 py-2 text-sm font-semibold transition-colors ${
                    isStart
                      ? 'mx-1 inline-flex items-center gap-1.5 rounded-xl border border-[#FF8239]/50 bg-[#FF8239]/12 text-[#FFAB69] hover:border-[#FF8239] hover:bg-[#FF8239]/20 hover:text-[#FFF4EA]'
                      : isActive
                        ? 'text-[#FF8239]'
                        : 'text-[#C8BDB5] hover:text-[#FFF4EA]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      {isStart && <Play className="h-3.5 w-3.5 fill-current text-[#FF8239]" />}
                      {item.label}
                    </span>
                    {!isStart && (
                      <span
                        className={`absolute bottom-0 left-3 right-3 h-0.5 origin-left bg-[#FF8239] shadow-[0_0_10px_#FF8239] transition-transform duration-200 ${
                          isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                        }`}
                      />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* RIGHT SIDE: Admin Login + Thin Separator + Official VVIT University Logo + Mobile Menu */}
        <div className="flex items-center gap-2.5 lg:gap-3.5">
          <Link
            to="/admin/login"
            className="hidden items-center gap-2 rounded-xl border border-[#FF8239]/60 bg-[#191512]/90 px-4 py-2 text-xs font-semibold text-[#FFF4EA] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FF8239] hover:shadow-[0_0_20px_rgba(255,130,57,0.35)] lg:inline-flex"
          >
            <Lock className="h-3.5 w-3.5 text-[#FF8239]" />
            <span>Admin Login</span>
          </Link>

          <span className="hidden h-8 w-px bg-[rgba(255,130,57,0.3)] lg:block" aria-hidden="true" />

          <VvitLogo imgClassName="h-[36px] sm:h-[40px] lg:h-[50px]" className="px-1.5 py-0.5 lg:px-2 lg:py-1" />

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#FF8239]/40 bg-[#191512] text-[#FF8239] transition-colors hover:border-[#FF8239] hover:shadow-[0_0_16px_rgba(255,130,57,0.3)] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Smooth Slide-In Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 top-[68px] z-40 bg-black/70 backdrop-blur-sm lg:hidden"
              aria-hidden="true"
            />
            <motion.div
              initial={{ x: '100%', opacity: 0.5 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed right-0 top-[68px] z-50 flex max-h-[calc(100vh-68px)] min-h-[calc(100vh-68px)] w-[min(86vw,340px)] flex-col overflow-y-auto border-b border-l border-[#FF8239]/35 bg-[#09090A] p-5 shadow-[-12px_12px_40px_rgba(255,130,57,0.22)] lg:hidden"
            >
              <div className="mb-4 flex items-center justify-between border-b border-[rgba(255,130,57,0.2)] pb-3">
                <span className="font-display text-xs font-bold tracking-widest text-[#FFAB69]">
                  NAVIGATION
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#FF8239]/35 bg-[#191512] text-[#FF8239]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex flex-col gap-1.5">
                {NAV_ITEMS.map((item) => {
                  const isStart = item.to === '/register';
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) =>
                        `flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                          isActive
                            ? 'border border-[#FF8239]/40 bg-[#241C17] text-[#FF8239] shadow-[0_0_16px_rgba(255,130,57,0.15)]'
                            : 'text-[#C8BDB5] hover:bg-[#191512] hover:text-[#FFF4EA]'
                        }`
                      }
                    >
                      <span>{isStart ? 'Start Treasure Hunt' : item.label}</span>
                      {isStart && <Play className="h-3.5 w-3.5 fill-current text-[#FF8239]" />}
                    </NavLink>
                  );
                })}
                <NavLink
                  to="/leaderboard"
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                      isActive
                        ? 'border border-[#FF8239]/40 bg-[#241C17] text-[#FF8239]'
                        : 'text-[#C8BDB5] hover:bg-[#191512] hover:text-[#FFF4EA]'
                    }`
                  }
                >
                  <Trophy className="h-4 w-4 text-[#FF8239]" />
                  <span>Leaderboard</span>
                </NavLink>
                <Link
                  to="/admin/login"
                  className="mt-3 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#FF8239]/60 bg-[#191512] px-4 py-2.5 text-sm font-semibold text-[#FFF4EA] shadow-[0_0_20px_rgba(255,130,57,0.2)]"
                >
                  <Lock className="h-4 w-4 text-[#FF8239]" />
                  <span>Admin Login</span>
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
