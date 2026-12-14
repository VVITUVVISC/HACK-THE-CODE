import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { DualOfficialLogos } from '../../components/common/OfficialLogos';
import { PixelButton } from '../../components/common/PixelButton';
import { PixelCard } from '../../components/common/PixelCard';
import { GlobalArenaBackground } from '../../components/three/GlobalArenaBackground';
import { LazyShowcase3D } from '../../components/three/LazyShowcase3D';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { apiClient } from '../../services/apiClient';

export function AdminLoginPage() {
  const { admin, login } = useAdminAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    if (admin) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [admin, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setSubmitting(true);
    try {
      await login(email.trim().toLowerCase(), password);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setInfoMessage(null);
    if (!email.trim()) {
      setError('Enter your administrator email address first to request password recovery.');
      return;
    }
    try {
      const res = await apiClient.adminForgotPassword(email.trim().toLowerCase());
      setInfoMessage(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process recovery request.');
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-x-hidden bg-[#09090A] px-4 py-12 text-[#FFF4EA]">
      <GlobalArenaBackground variant="admin" />

      <div className="relative z-10 w-full max-w-5xl space-y-5">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#C8BDB5] transition-colors hover:text-[#FF8239]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left Side: 3D Robot with Security Shield, Lock, Holographic Rings & Bug Bots */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            className="hidden h-[430px] lg:col-span-6 lg:block"
          >
            <PixelCard glow="orange" className="h-full p-2">
              <LazyShowcase3D variant="admin-shield" />
            </PixelCard>
          </motion.div>

          {/* Right Side: Email & Password Only */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-6"
          >
            <PixelCard glow="orange" className="p-6 sm:p-8">
              <div className="mb-6 space-y-3 text-center">
                <DualOfficialLogos vviscClass="h-11" vvitClass="h-9" separator="divider" />
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#FF8239]/55 bg-[#100D0B] shadow-[0_0_20px_rgba(255,130,57,0.22)]">
                  <ShieldCheck className="h-5 w-5 text-[#FF8239]" />
                </div>
                <h1 className="font-display text-xl font-black uppercase tracking-wider text-[#FFF4EA]">
                  ADMIN LOGIN
                </h1>
                <p className="text-xs text-[#C8BDB5]">Authorized VVISC &amp; VVIT University Organizers Only</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#C8BDB5]">
                    <Mail className="h-3.5 w-3.5 text-[#FF8239]" />
                    <span>Email Address</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="organizer@vvit.edu.in"
                    className="cyber-input w-full rounded-xl px-4 py-3 font-mono text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#C8BDB5]">
                    <Lock className="h-3.5 w-3.5 text-[#FF8239]" />
                    <span>Password</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="cyber-input w-full rounded-xl py-3 pl-4 pr-11 font-mono text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3.5 top-3 text-[#C8BDB5] transition-colors hover:text-[#FF8239]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-xs font-medium text-[#FFAB69] hover:text-[#FF8239]"
                  >
                    Forgot password?
                  </button>
                </div>

                {error && (
                  <div className="rounded-xl border border-[#FF5757]/60 bg-[#FF5757]/12 p-3 text-xs text-[#FF5757]">
                    {error}
                  </div>
                )}

                {infoMessage && (
                  <div className="rounded-xl border border-emerald-400/50 bg-emerald-400/10 p-3 text-xs text-emerald-300">
                    {infoMessage}
                  </div>
                )}

                <PixelButton type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
                  {submitting ? 'VERIFYING...' : 'Login'}
                </PixelButton>
              </form>
            </PixelCard>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
