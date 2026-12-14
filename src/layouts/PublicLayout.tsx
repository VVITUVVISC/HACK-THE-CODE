import { Outlet, useLocation } from 'react-router-dom';
import { AnnouncementBanner } from '../components/common/AnnouncementBanner';
import { Footer } from '../components/navigation/Footer';
import { Navbar } from '../components/navigation/Navbar';
import { GlobalArenaBackground, type BackgroundVariant } from '../components/three/GlobalArenaBackground';

export function PublicLayout() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  const variant: BackgroundVariant = pathname.startsWith('/how-it-works')
    ? 'how'
    : pathname.startsWith('/register')
      ? 'register'
      : pathname.startsWith('/result')
        ? 'results'
        : pathname.startsWith('/instructions')
          ? 'hunt'
          : 'arena';

  return (
    <div className="relative flex min-h-screen flex-col bg-[#09090A] text-[#FFF4EA]">
      {!isHome && <GlobalArenaBackground variant={variant} />}
      <AnnouncementBanner />
      <Navbar />
      <main className="relative z-10 flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
