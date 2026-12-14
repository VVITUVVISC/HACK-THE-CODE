import { Link } from 'react-router-dom';
import { VviscLogo, VvitLogo } from '../common/OfficialLogos';

export function Footer() {
  return (
    <footer className="relative z-10 bg-[#09090A]/95 text-sm text-[#C8BDB5] backdrop-blur-md">
      {/* Thin animated orange gradient line above footer */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#FF8239] to-transparent opacity-80 shadow-[0_0_16px_rgba(255,130,57,0.5)]" />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 text-center md:grid-cols-3 md:text-left">
          {/* LEFT: VVISC logo + name */}
          <div className="flex flex-col items-center gap-2.5 md:items-start">
            <VviscLogo imgClassName="h-14" withFrame={true} />
            <p className="font-display text-xs font-bold uppercase tracking-wider text-[#FFF4EA]">
              VVISC
            </p>
          </div>

          {/* CENTER: HACK THE CODE + Digital Treasure Hunt + Quick Links */}
          <div className="flex flex-col items-center space-y-2 text-center">
            <p className="font-display text-base font-black tracking-wider text-[#FF8239]">
              HACK THE CODE
            </p>
            <p className="text-xs font-semibold text-[#FFF4EA]">
              Digital Treasure Hunt &bull; VVIT University Intramurals 2026
            </p>
            <div className="flex flex-wrap items-center justify-center gap-5 pt-2 text-xs font-medium">
              <Link to="/" className="transition-colors hover:text-[#FF8239]">Home</Link>
              <Link to="/event" className="transition-colors hover:text-[#FF8239]">Event Details</Link>
              <Link to="/how-it-works" className="transition-colors hover:text-[#FF8239]">How It Works</Link>
              <Link to="/leaderboard" className="transition-colors hover:text-[#FF8239]">Leaderboard</Link>
              <Link to="/register" className="transition-colors hover:text-[#FF8239]">Start Hunt</Link>
            </div>
          </div>

          {/* RIGHT: VVIT University logo + name */}
          <div className="flex flex-col items-center gap-2.5 md:items-end">
            <VvitLogo imgClassName="h-12" />
            <p className="font-display text-xs font-bold uppercase tracking-wider text-[#FFF4EA]">
              VVIT University
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-[rgba(255,130,57,0.18)] pt-6 text-center font-mono text-xs text-[#C8BDB5]">
          &copy; 2026 VVISC | VVIT University. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}
