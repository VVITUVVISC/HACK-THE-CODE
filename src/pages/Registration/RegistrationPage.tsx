import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, CheckCircle2, GraduationCap, Hash, Mail, ShieldAlert, User } from 'lucide-react';
import { DualOfficialLogos } from '../../components/common/OfficialLogos';
import { PixelButton } from '../../components/common/PixelButton';
import { PixelCard } from '../../components/common/PixelCard';
import { LazyShowcase3D } from '../../components/three/LazyShowcase3D';
import { useEvent } from '../../context/EventContext';
import { useParticipant } from '../../context/ParticipantContext';
import { apiClient, setParticipantToken } from '../../services/apiClient';
import type { YearOfStudy } from '../../types';

const YEARS: YearOfStudy[] = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export function RegistrationPage() {
  const { settings } = useEvent();
  const { state, refreshState } = useParticipant();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [yearOfStudy, setYearOfStudy] = useState<YearOfStudy>('2nd Year');
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{ code: string; resumed: boolean } | null>(null);

  useEffect(() => {
    if (state?.participant && state.attempt?.status === 'in_progress') {
      navigate(`/hunt/round-${state.attempt.current_round}`, { replace: true });
    } else if (state?.participant && state.attempt?.status === 'completed') {
      navigate('/hunt/congratulations', { replace: true });
    } else if (
      state?.participant &&
      (state.attempt?.status === 'time_expired' ||
        state.attempt?.status === 'eliminated' ||
        state.attempt?.status === 'disqualified')
    ) {
      navigate('/result', { replace: true });
    }
  }, [state, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanRoll = rollNumber.trim().toUpperCase();

    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (cleanRoll.length < 3) {
      setError('Please enter a valid college roll number.');
      return;
    }
    if (settings?.require_department && !department.trim()) {
      setError('Department is required by organizers.');
      return;
    }
    if (settings?.require_college && !collegeName.trim()) {
      setError('College name is required by organizers.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiClient.registerParticipant({
        email: cleanEmail,
        roll_number: cleanRoll,
        year_of_study: yearOfStudy,
        full_name: cleanName,
        department: department.trim() || undefined,
        college_name: collegeName.trim() || undefined,
      });
      setParticipantToken(res.session_token);
      await refreshState();
      setSuccessInfo({ code: res.participant.participant_code, resumed: res.resumed });
      window.setTimeout(() => {
        navigate('/select-language');
      }, 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center py-12">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Column: 3D Robot, Floating ID Card, Portal, Bug Bots + Speech Bubble */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col items-center space-y-4 lg:col-span-6"
        >
          <div className="relative rounded-2xl border border-[#FF8239]/40 bg-[#191512]/90 px-5 py-3 text-center font-semibold text-[#FFF4EA] shadow-[0_0_24px_rgba(255,130,57,0.18)]">
            &ldquo;Ready to begin your mission?&rdquo;
            <span className="absolute -bottom-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border-b border-r border-[#FF8239]/40 bg-[#191512]" />
          </div>

          <div className="h-[340px] w-full sm:h-[420px]">
            <LazyShowcase3D variant="register-mission" />
          </div>
        </motion.div>

        {/* Right Column: Metallic Black & Orange Form Card */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-6"
        >
          <PixelCard glow="orange" className="p-6 sm:p-8">
            <div className="mb-6 space-y-3 text-center">
              <DualOfficialLogos vviscClass="h-12" vvitClass="h-10" separator="divider" />
              <div>
                <p className="font-display text-xs font-extrabold tracking-[0.2em] text-[#FF8239]">
                  HACK THE CODE
                </p>
                <p className="text-xs font-medium text-[#C8BDB5]">Participant Registration</p>
              </div>
              <h1 className="font-display text-2xl font-black uppercase tracking-tight text-[#FFF4EA] sm:text-3xl">
                ENTER THE <span className="text-gradient-orange">HUNT</span>
              </h1>
              <p className="text-xs text-[#C8BDB5]">
                Register once with your college details. Returning players can enter the exact same
                email and roll number to resume.
              </p>
            </div>

            {!settings?.registration_open && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-400/50 bg-amber-400/10 p-3 text-xs text-amber-200">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  New registrations are currently paused by organizers. Previously registered
                  participants can still resume using their exact email and roll number.
                </span>
              </div>
            )}

            {successInfo ? (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="space-y-4 py-8 text-center"
              >
                <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
                <h2 className="font-display text-lg font-bold text-[#FFAB69]">
                  {successInfo.resumed ? 'SESSION RESUMED!' : 'REGISTRATION CONFIRMED!'}
                </h2>
                <p className="font-mono text-sm text-[#C8BDB5]">
                  Participant ID: <span className="font-bold text-[#FFF4EA]">{successInfo.code}</span>
                </p>
                <p className="text-xs text-[#C8BDB5]">Opening programming language selection...</p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Participant Name */}
                <div className="group">
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C8BDB5] transition-colors group-focus-within:text-[#FFAB69]">
                    <User className="h-3.5 w-3.5 text-[#FF8239]" />
                    <span>Participant Name *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    className="cyber-input w-full rounded-xl px-4 py-3 text-sm"
                  />
                </div>

                {/* Email */}
                <div className="group">
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C8BDB5] transition-colors group-focus-within:text-[#FFAB69]">
                    <Mail className="h-3.5 w-3.5 text-[#FF8239]" />
                    <span>Email Address *</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@vvit.edu.in"
                    className="cyber-input w-full rounded-xl px-4 py-3 font-mono text-sm"
                  />
                </div>

                {/* Roll Number */}
                <div className="group">
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C8BDB5] transition-colors group-focus-within:text-[#FFAB69]">
                    <Hash className="h-3.5 w-3.5 text-[#FF8239]" />
                    <span>Roll Number *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value.toUpperCase())}
                    placeholder="23BQ1A0501"
                    className="cyber-input w-full rounded-xl px-4 py-3 font-mono text-sm uppercase"
                  />
                </div>

                {/* Year of Study */}
                <div className="group">
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C8BDB5] transition-colors group-focus-within:text-[#FFAB69]">
                    <GraduationCap className="h-3.5 w-3.5 text-[#FF8239]" />
                    <span>Year of Study *</span>
                  </label>
                  <select
                    value={yearOfStudy}
                    onChange={(e) => setYearOfStudy(e.target.value as YearOfStudy)}
                    className="cyber-input w-full rounded-xl px-4 py-3 text-sm"
                  >
                    {YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                {settings?.require_department && (
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C8BDB5]">
                      <Building2 className="h-3.5 w-3.5 text-[#FF8239]" />
                      <span>Department *</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="CSE / IT / AI&ML"
                      className="cyber-input w-full rounded-xl px-4 py-3 text-sm"
                    />
                  </div>
                )}

                {settings?.require_college && (
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C8BDB5]">
                      <Building2 className="h-3.5 w-3.5 text-[#FF8239]" />
                      <span>College Name *</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={collegeName}
                      onChange={(e) => setCollegeName(e.target.value)}
                      placeholder="Vasireddy Venkatadri Institute of Technology"
                      className="cyber-input w-full rounded-xl px-4 py-3 text-sm"
                    />
                  </div>
                )}

                {error && (
                  <div className="animate-shake rounded-xl border border-[#FF5757]/60 bg-[#FF5757]/12 p-3 text-xs font-medium text-[#FF5757]">
                    {error}
                  </div>
                )}

                <div className="rounded-xl border border-[rgba(255,130,57,0.2)] bg-[#100D0B] p-3 text-[11px] leading-relaxed text-[#C8BDB5]">
                  <span className="font-semibold text-[#FFF4EA]">Privacy Notice:</span> Your registration
                  details, scores, round progress, and completion time are visible to authorized VVISC
                  organizers. Only your anonymous Participant ID appears publicly.
                </div>

                <PixelButton type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
                  <span>{submitting ? 'VERIFYING ACCESS...' : 'Begin Your Adventure →'}</span>
                </PixelButton>
              </form>
            )}
          </PixelCard>
        </motion.div>
      </div>
    </div>
  );
}
