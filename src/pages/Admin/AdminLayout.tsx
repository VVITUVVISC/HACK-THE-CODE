import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  Bell,
  FileCode2,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Shield,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { VviscLogo, VvitLogo } from '../../components/common/OfficialLogos';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useEvent } from '../../context/EventContext';

const SIDEBAR_LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/participants', label: 'Participants', icon: Users },
  { to: '/admin/dashboard?tab=live', label: 'Live Competition', icon: Activity },
  { to: '/admin/questions', label: 'Question Management', icon: FileCode2 },
  { to: '/admin/questions?tab=rounds', label: 'Round Management', icon: Layers },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/admin/results', label: 'Results', icon: Award },
  { to: '/admin/settings', label: 'Event Settings', icon: Settings },
  { to: '/admin/settings?tab=admins', label: 'Manage Admins', icon: Shield },
];

export function AdminLayout() {
  const { admin, loading, logout } = useAdminAuth();
  const { event, settings } = useEvent();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !admin) {
      navigate('/admin/login', { replace: true });
    }
  }, [loading, admin, navigate]);

  if (loading || !admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090A] font-display text-xs text-[#FFAB69]">
        VERIFYING ADMIN SESSION...
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="flex min-h-screen bg-[#09090A] text-[#FFF4EA]">
      {/* Dark Metallic Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[rgba(255,130,57,0.24)] bg-[#100D0B] transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[rgba(255,130,57,0.22)] px-4">
          <Link to="/" className="flex items-center gap-2.5">
            <VviscLogo imgClassName="h-10" />
            <div>
              <p className="font-display text-[11px] font-bold tracking-wider text-[#FF8239]">
                ADMIN CONSOLE
              </p>
              <p className="font-mono text-[10px] text-[#C8BDB5]">VVISC</p>
            </div>
          </Link>
          <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden">
            <X className="h-5 w-5 text-[#C8BDB5]" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {SIDEBAR_LINKS.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  isActive && !item.to.includes('?')
                    ? 'border border-[#FF8239]/55 bg-[#241C17] text-[#FFAB69] shadow-[0_0_14px_rgba(255,130,57,0.16)]'
                    : 'text-[#C8BDB5] hover:bg-[#191512] hover:text-[#FFF4EA]'
                }`
              }
            >
              <item.icon className="h-4 w-4 shrink-0 text-[#FF8239]" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-[rgba(255,130,57,0.2)] p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl border border-[#FF5757]/50 bg-[#FF5757]/10 px-3 py-2.5 text-sm font-semibold text-[#FF5757] transition-colors hover:bg-[#FF5757] hover:text-[#09090A]"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[rgba(255,130,57,0.22)] bg-[#100D0B]/95 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-[rgba(255,130,57,0.3)] p-1.5 text-[#FF8239] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <VviscLogo imgClassName="h-8 lg:hidden" />
            <div>
              <span className="font-display text-xs font-bold tracking-wider text-[#FFF4EA]">
                {event?.name ?? 'HACK THE CODE'}
              </span>
              <span className="ml-3 rounded-full border border-[#FF8239]/50 bg-[#FF8239]/12 px-2.5 py-0.5 font-mono text-[10px] uppercase text-[#FFAB69]">
                {settings?.competition_status ?? 'waiting'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/settings"
              className="hidden items-center gap-1.5 text-xs font-medium text-[#C8BDB5] hover:text-[#FF8239] sm:inline-flex"
            >
              <Bell className="h-4 w-4 text-[#FF8239]" />
              <span>Controls</span>
            </Link>
            <div className="hidden rounded-xl border border-[rgba(255,130,57,0.28)] bg-[#09090A] px-3 py-1 font-mono text-xs md:block">
              <span className="text-[#C8BDB5]">{admin.email}</span>
              <span className="ml-2 text-[#FF8239]">({admin.role})</span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="hidden items-center gap-1.5 rounded-xl border border-[rgba(255,130,57,0.28)] px-3 py-1 text-xs text-[#C8BDB5] hover:border-[#FF5757] hover:text-[#FF5757] sm:inline-flex"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
            <VvitLogo imgClassName="h-8" className="px-1.5 py-0.5" />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
