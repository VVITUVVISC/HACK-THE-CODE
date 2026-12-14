import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Megaphone, Pause, Play, RotateCcw, Save, Shield, Square, Trash2, UserPlus } from 'lucide-react';
import { PixelButton } from '../../components/common/PixelButton';
import { PixelCard } from '../../components/common/PixelCard';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useEvent } from '../../context/EventContext';
import { apiClient } from '../../services/apiClient';
import type { AdminUser, CompetitionLanguage } from '../../types';

export function AdminSettingsPage() {
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'settings';
  const { admin } = useAdminAuth();
  const { event, settings, refreshEvent } = useEvent();

  const [eventName, setEventName] = useState(event?.name ?? 'HACK THE CODE');
  const [eventDate, setEventDate] = useState(event?.event_date ?? '2026-12-15');
  const [eventTime, setEventTime] = useState(event?.event_time ?? '10:00 AM IST');
  const [venue, setVenue] = useState(event?.venue ?? '');
  const [participationMode, setParticipationMode] = useState(event?.participation_mode ?? 'Individual');
  const [language, setLanguage] = useState(event?.programming_language ?? 'Python 3');

  const [duration, setDuration] = useState(settings?.duration_minutes ?? 15);
  const [maxParticipants, setMaxParticipants] = useState(settings?.max_participants ?? 500);
  const [maxAttempts, setMaxAttempts] = useState(settings?.max_attempts ?? 1);
  const [r1Pts, setR1Pts] = useState(settings?.round1_points ?? 20);
  const [r2Pts, setR2Pts] = useState(settings?.round2_points ?? 30);
  const [r3Pts, setR3Pts] = useState(settings?.round3_points ?? 50);
  const [hintPenalty, setHintPenalty] = useState(settings?.hint_penalty ?? 10);
  const [wrongPenalty, setWrongPenalty] = useState(settings?.incorrect_penalty ?? 2);
  const [hintsEnabled, setHintsEnabled] = useState(settings?.hints_enabled ?? true);
  const [lbVisible, setLbVisible] = useState(settings?.leaderboard_visible ?? true);
  const [lbFrozen, setLbFrozen] = useState(settings?.leaderboard_frozen ?? false);
  const [lbLimit, setLbLimit] = useState<string>(settings?.leaderboard_limit ? String(settings.leaderboard_limit) : 'all');
  const [reqName, setReqName] = useState(settings?.require_name ?? false);
  const [reqDept, setReqDept] = useState(settings?.require_department ?? false);
  const [reqCollege, setReqCollege] = useState(settings?.require_college ?? false);
  const [enabledLangs, setEnabledLangs] = useState<CompetitionLanguage[]>(
    settings?.enabled_languages ?? ['c', 'java', 'python'],
  );
  const [rulesText, setRulesText] = useState((settings?.rules_json ?? []).join('\n'));

  const [announcementText, setAnnouncementText] = useState('');
  const [announcementSeverity, setAnnouncementSeverity] = useState<'info' | 'warning' | 'success' | 'urgent'>('info');

  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [newAdminName, setNewAdminName] = useState('');

  const [confirmCmd, setConfirmCmd] = useState<{ cmd: string; label: string } | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  useEffect(() => {
    if (event) {
      setEventName(event.name);
      setEventDate(event.event_date);
      setEventTime(event.event_time);
      setVenue(event.venue);
      setParticipationMode(event.participation_mode);
      setLanguage(event.programming_language);
    }
    if (settings) {
      setDuration(settings.duration_minutes);
      setMaxParticipants(settings.max_participants);
      setMaxAttempts(settings.max_attempts);
      setR1Pts(settings.round1_points);
      setR2Pts(settings.round2_points);
      setR3Pts(settings.round3_points);
      setHintPenalty(settings.hint_penalty);
      setWrongPenalty(settings.incorrect_penalty);
      setHintsEnabled(settings.hints_enabled);
      setLbVisible(settings.leaderboard_visible);
      setLbFrozen(settings.leaderboard_frozen);
      setLbLimit(settings.leaderboard_limit ? String(settings.leaderboard_limit) : 'all');
      setReqName(settings.require_name);
      setReqDept(settings.require_department);
      setReqCollege(settings.require_college);
      setEnabledLangs(settings.enabled_languages ?? ['c', 'java', 'python']);
      setRulesText((settings.rules_json ?? []).join('\n'));
    }
  }, [event, settings]);

  const loadAdmins = useCallback(async () => {
    try {
      const res = await apiClient.adminAction<{ admins: AdminUser[] }>('list_admins');
      setAdmins(res.admins);
    } catch {
      // ignore if non-owner
    }
  }, []);

  useEffect(() => {
    void loadAdmins();
  }, [loadAdmins]);

  const runControl = async (command: string) => {
    setFeedback(null);
    try {
      await apiClient.adminAction('control_competition', { command });
      await refreshEvent();
      setFeedback({ type: 'ok', msg: `Command executed: ${command}` });
    } catch (err) {
      setFeedback({ type: 'err', msg: err instanceof Error ? err.message : 'Command failed.' });
    } finally {
      setConfirmCmd(null);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await apiClient.adminAction('update_event_and_settings', {
        event_patch: {
          name: eventName,
          event_date: eventDate,
          event_time: eventTime,
          venue,
          participation_mode: participationMode,
          programming_language: language,
        },
        settings_patch: {
          duration_minutes: Number(duration),
          max_participants: Number(maxParticipants),
          max_attempts: Number(maxAttempts),
          round1_points: Number(r1Pts),
          round2_points: Number(r2Pts),
          round3_points: Number(r3Pts),
          hint_penalty: Number(hintPenalty),
          incorrect_penalty: Number(wrongPenalty),
          hints_enabled: hintsEnabled,
          leaderboard_visible: lbVisible,
          leaderboard_frozen: lbFrozen,
          leaderboard_limit: lbLimit === 'all' ? null : Number(lbLimit),
          require_name: reqName,
          require_department: reqDept,
          require_college: reqCollege,
          enabled_languages: enabledLangs.length ? enabledLangs : ['python'],
          rules_json: rulesText.split('\n').map((s) => s.trim()).filter(Boolean),
        },
      });
      await refreshEvent();
      setFeedback({ type: 'ok', msg: 'Event settings saved to database!' });
    } catch (err) {
      setFeedback({ type: 'err', msg: err instanceof Error ? err.message : 'Failed to save settings.' });
    }
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementText.trim()) return;
    setFeedback(null);
    try {
      await apiClient.adminAction('post_announcement', {
        message: announcementText.trim(),
        severity: announcementSeverity,
      });
      setAnnouncementText('');
      await refreshEvent();
      setFeedback({ type: 'ok', msg: 'Live announcement broadcasted!' });
    } catch (err) {
      setFeedback({ type: 'err', msg: err instanceof Error ? err.message : 'Announcement failed.' });
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await apiClient.adminAction('manage_admin', {
        operation: 'create',
        email: newAdminEmail,
        password: newAdminPassword,
        full_name: newAdminName || 'VVIT Organizer',
      });
      setNewAdminEmail('');
      setNewAdminPassword('');
      setNewAdminName('');
      await loadAdmins();
      setFeedback({ type: 'ok', msg: 'Administrator added successfully!' });
    } catch (err) {
      setFeedback({ type: 'err', msg: err instanceof Error ? err.message : 'Unable to add admin.' });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-xl font-bold uppercase text-[#FFF4EA]">
          {activeTab === 'admins' ? 'MANAGE ADMINISTRATORS' : 'EVENT CONTROL PANEL & SETTINGS'}
        </h1>
        <p className="mt-1 text-xs text-[#C8BDB5]">
          Centralized competition lifecycle controls, scoring rules, leaderboard visibility, and organizer accounts.
        </p>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border p-3 text-xs ${
            feedback.type === 'ok'
              ? 'border-emerald-400/50 bg-emerald-400/10 text-emerald-300'
              : 'border-[#FF5757]/60 bg-[#FF5757]/12 text-[#FF5757]'
          }`}
        >
          {feedback.msg}
        </div>
      )}

      <PixelCard glow="orange" className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xs font-bold uppercase text-[#FFAB69]">
            COMPETITION LIFECYCLE CONTROLS
          </h2>
          <div className="font-mono text-xs text-[#C8BDB5]">
            Registration: <strong className="text-[#FFF4EA]">{settings?.registration_open ? 'OPEN' : 'CLOSED'}</strong> | Status:{' '}
            <strong className="uppercase text-[#FF8239]">{settings?.competition_status}</strong>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <PixelButton variant="outline-green" size="sm" onClick={() => void runControl('open_registration')}>
            Open Registration
          </PixelButton>
          <PixelButton variant="ghost" size="sm" onClick={() => void runControl('close_registration')}>
            Close Registration
          </PixelButton>
          <PixelButton variant="primary" size="sm" onClick={() => void runControl('start_competition')}>
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Start Competition</span>
          </PixelButton>
          <PixelButton variant="secondary" size="sm" onClick={() => void runControl('pause_competition')}>
            <Pause className="h-3.5 w-3.5" />
            <span>Pause</span>
          </PixelButton>
          <PixelButton variant="outline-green" size="sm" onClick={() => void runControl('resume_competition')}>
            Resume
          </PixelButton>
          <PixelButton
            variant="danger"
            size="sm"
            onClick={() => setConfirmCmd({ cmd: 'end_competition', label: 'End the active competition for all players?' })}
          >
            <Square className="h-3.5 w-3.5" />
            <span>End Competition</span>
          </PixelButton>
          <PixelButton variant="primary" size="sm" onClick={() => void runControl('publish_results')}>
            Publish Results
          </PixelButton>
          <PixelButton
            variant="danger"
            size="sm"
            onClick={() =>
              setConfirmCmd({
                cmd: 'reset_competition',
                label: 'DELETE all participant attempts, submissions, and results and reset competition to Waiting?',
              })
            }
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Competition</span>
          </PixelButton>
        </div>
      </PixelCard>

      <PixelCard className="space-y-3 p-5">
        <div className="flex items-center gap-2 font-display text-xs font-bold uppercase text-[#FF8239]">
          <Megaphone className="h-4 w-4" />
          <span>BROADCAST ANNOUNCEMENT</span>
        </div>
        <form onSubmit={handlePostAnnouncement} className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={announcementText}
            onChange={(e) => setAnnouncementText(e.target.value)}
            placeholder="Announcement shown across the website..."
            className="cyber-input flex-1 rounded-xl px-3.5 py-2 text-sm"
          />
          <select
            value={announcementSeverity}
            onChange={(e) => setAnnouncementSeverity(e.target.value as 'info' | 'warning' | 'success' | 'urgent')}
            className="cyber-input rounded-xl px-3 py-2 text-xs"
          >
            <option value="info">Info</option>
            <option value="success">Success</option>
            <option value="warning">Warning</option>
            <option value="urgent">Urgent</option>
          </select>
          <PixelButton type="submit" variant="secondary" size="sm">
            Publish Banner
          </PixelButton>
        </form>
      </PixelCard>

      <form onSubmit={handleSaveSettings}>
        <PixelCard className="space-y-6 p-6 text-xs">
          <h2 className="font-display text-xs font-bold uppercase text-[#FFAB69]">
            EVENT, TIMER &amp; SCORING CONFIGURATION
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-[#C8BDB5]">Event Name</label>
              <input value={eventName} onChange={(e) => setEventName(e.target.value)} className="cyber-input w-full rounded-xl p-2.5" />
            </div>
            <div>
              <label className="mb-1 block text-[#C8BDB5]">Event Date (IST)</label>
              <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="cyber-input w-full rounded-xl p-2.5" />
            </div>
            <div>
              <label className="mb-1 block text-[#C8BDB5]">Event Time (Asia/Kolkata)</label>
              <input value={eventTime} onChange={(e) => setEventTime(e.target.value)} className="cyber-input w-full rounded-xl p-2.5" />
            </div>
            <div>
              <label className="mb-1 block text-[#C8BDB5]">Venue</label>
              <input value={venue} onChange={(e) => setVenue(e.target.value)} className="cyber-input w-full rounded-xl p-2.5" />
            </div>
            <div>
              <label className="mb-1 block text-[#C8BDB5]">Participation Mode</label>
              <input value={participationMode} onChange={(e) => setParticipationMode(e.target.value)} className="cyber-input w-full rounded-xl p-2.5" />
            </div>
            <div>
              <label className="mb-1 block text-[#C8BDB5]">Programming Language</label>
              <input value={language} onChange={(e) => setLanguage(e.target.value)} className="cyber-input w-full rounded-xl p-2.5" />
            </div>

            <div>
              <label className="mb-1 block text-[#C8BDB5]">Time Limit Preset / Custom (Minutes)</label>
              <div className="flex gap-1.5">
                {[10, 15, 20, 30].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDuration(m)}
                    className={`rounded-xl border px-2.5 py-1.5 font-mono ${
                      duration === m ? 'border-[#FF8239] bg-[#FF8239]/20 text-[#FFAB69]' : 'border-[rgba(255,130,57,0.22)] bg-[#09090A] text-[#C8BDB5]'
                    }`}
                  >
                    {m}m
                  </button>
                ))}
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="cyber-input w-20 rounded-xl p-1.5 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[#C8BDB5]">Max Participants</label>
              <input type="number" min={1} value={maxParticipants} onChange={(e) => setMaxParticipants(Number(e.target.value))} className="cyber-input w-full rounded-xl p-2.5 font-mono" />
            </div>
            <div>
              <label className="mb-1 block text-[#C8BDB5]">Max Attempts</label>
              <input type="number" min={1} max={5} value={maxAttempts} onChange={(e) => setMaxAttempts(Number(e.target.value))} className="cyber-input w-full rounded-xl p-2.5 font-mono" />
            </div>

            <div>
              <label className="mb-1 block text-[#C8BDB5]">Round 1 / Round 2 / Round 3 Points</label>
              <div className="grid grid-cols-3 gap-2">
                <input type="number" min={0} value={r1Pts} onChange={(e) => setR1Pts(Number(e.target.value))} className="cyber-input rounded-xl p-2.5 font-mono" />
                <input type="number" min={0} value={r2Pts} onChange={(e) => setR2Pts(Number(e.target.value))} className="cyber-input rounded-xl p-2.5 font-mono" />
                <input type="number" min={0} value={r3Pts} onChange={(e) => setR3Pts(Number(e.target.value))} className="cyber-input rounded-xl p-2.5 font-mono" />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[#C8BDB5]">Hint Penalty / Incorrect Penalty</label>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" min={0} value={hintPenalty} onChange={(e) => setHintPenalty(Number(e.target.value))} className="cyber-input rounded-xl p-2.5 font-mono" />
                <input type="number" min={0} value={wrongPenalty} onChange={(e) => setWrongPenalty(Number(e.target.value))} className="cyber-input rounded-xl p-2.5 font-mono" />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[#C8BDB5]">Public Leaderboard Display Limit</label>
              <select value={lbLimit} onChange={(e) => setLbLimit(e.target.value)} className="cyber-input w-full rounded-xl p-2.5">
                <option value="all">Show All Participants</option>
                <option value="3">Top 3 Only</option>
                <option value="10">Top 10 Only</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 border-t border-[rgba(255,130,57,0.2)] pt-4">
            <label className="flex items-center gap-2 text-[#FFF4EA]">
              <input type="checkbox" checked={hintsEnabled} onChange={(e) => setHintsEnabled(e.target.checked)} className="accent-[#FF8239]" />
              <span>Enable Hints</span>
            </label>
            <label className="flex items-center gap-2 text-[#FFF4EA]">
              <input type="checkbox" checked={lbVisible} onChange={(e) => setLbVisible(e.target.checked)} className="accent-[#FF8239]" />
              <span>Show Public Leaderboard</span>
            </label>
            <label className="flex items-center gap-2 text-[#FFF4EA]">
              <input type="checkbox" checked={lbFrozen} onChange={(e) => setLbFrozen(e.target.checked)} className="accent-[#FF8239]" />
              <span>Freeze Leaderboard</span>
            </label>
            <label className="flex items-center gap-2 text-[#FFF4EA]">
              <input type="checkbox" checked={reqName} onChange={(e) => setReqName(e.target.checked)} className="accent-[#FF8239]" />
              <span>Require Name Field</span>
            </label>
            <label className="flex items-center gap-2 text-[#FFF4EA]">
              <input type="checkbox" checked={reqDept} onChange={(e) => setReqDept(e.target.checked)} className="accent-[#FF8239]" />
              <span>Require Department Field</span>
            </label>
            <label className="flex items-center gap-2 text-[#FFF4EA]">
              <input type="checkbox" checked={reqCollege} onChange={(e) => setReqCollege(e.target.checked)} className="accent-[#FF8239]" />
              <span>Require College Field</span>
            </label>
          </div>

          <div className="border-t border-[rgba(255,130,57,0.2)] pt-4">
            <label className="mb-2 block text-[#C8BDB5]">Enabled Programming Languages (/select-language)</label>
            <div className="flex flex-wrap gap-5">
              {(['c', 'java', 'python'] as CompetitionLanguage[]).map((langId) => {
                const checked = enabledLangs.includes(langId);
                return (
                  <label key={langId} className="flex items-center gap-2 font-mono text-xs text-[#FFF4EA]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setEnabledLangs((prev) => Array.from(new Set([...prev, langId])));
                        } else if (enabledLangs.length > 1) {
                          setEnabledLangs((prev) => prev.filter((item) => item !== langId));
                        }
                      }}
                      className="accent-[#FF8239]"
                    />
                    <span className="uppercase">{langId === 'c' ? 'C Programming' : langId}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[#C8BDB5]">Competition Rules (one rule per line)</label>
            <textarea
              rows={5}
              value={rulesText}
              onChange={(e) => setRulesText(e.target.value)}
              className="cyber-input w-full rounded-xl p-3 font-mono"
            />
          </div>

          <div className="flex justify-end">
            <PixelButton type="submit" variant="primary" size="md">
              <Save className="h-4 w-4" />
              <span>Save All Settings</span>
            </PixelButton>
          </div>
        </PixelCard>
      </form>

      <PixelCard className="space-y-4 p-5">
        <div className="flex items-center gap-2 font-display text-xs font-bold uppercase text-[#FFAB69]">
          <Shield className="h-4 w-4 text-[#FF8239]" />
          <span>ORGANIZER ACCOUNTS ({admin?.role === 'owner' ? 'OWNER ACCESS' : 'READ ONLY'})</span>
        </div>

        <div className="space-y-2 font-mono text-xs">
          {admins.map((a) => (
            <div key={a.id} className="flex items-center justify-between rounded-xl border border-[rgba(255,130,57,0.2)] bg-[#09090A] px-3.5 py-2.5">
              <div>
                <span className="text-[#FFF4EA]">{a.email}</span>
                <span className="ml-2 text-[#FF8239]">({a.role})</span>
                {!a.is_active && <span className="ml-2 text-[#FF5757]">[INACTIVE]</span>}
              </div>
              {admin?.role === 'owner' && a.id !== admin.id && a.is_active && (
                <button
                  type="button"
                  onClick={async () => {
                    await apiClient.adminAction('manage_admin', { operation: 'remove', admin_id: a.id });
                    await loadAdmins();
                  }}
                  className="text-[#FF5757] hover:underline"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        {admin?.role === 'owner' && (
          <form onSubmit={handleCreateAdmin} className="grid grid-cols-1 gap-3 border-t border-[rgba(255,130,57,0.2)] pt-4 sm:grid-cols-4">
            <input
              type="email"
              required
              placeholder="New Admin Email"
              value={newAdminEmail}
              onChange={(e) => setNewAdminEmail(e.target.value)}
              className="cyber-input rounded-xl px-3 py-2 text-xs"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Password (min 8 chars)"
              value={newAdminPassword}
              onChange={(e) => setNewAdminPassword(e.target.value)}
              className="cyber-input rounded-xl px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Full Name"
              value={newAdminName}
              onChange={(e) => setNewAdminName(e.target.value)}
              className="cyber-input rounded-xl px-3 py-2 text-xs"
            />
            <PixelButton type="submit" variant="outline-green" size="sm">
              <UserPlus className="h-3.5 w-3.5" />
              <span>Add Admin</span>
            </PixelButton>
          </form>
        )}
      </PixelCard>

      {confirmCmd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <PixelCard glow="orange" className="w-full max-w-md space-y-4 p-6">
            <h3 className="font-display text-sm font-bold text-[#FF5757]">CONFIRM DESTRUCTIVE ACTION</h3>
            <p className="text-sm text-[#C8BDB5]">{confirmCmd.label}</p>
            <div className="flex justify-end gap-3">
              <PixelButton variant="ghost" size="sm" onClick={() => setConfirmCmd(null)}>
                Cancel
              </PixelButton>
              <PixelButton variant="danger" size="sm" onClick={() => void runControl(confirmCmd.cmd)}>
                Confirm
              </PixelButton>
            </div>
          </PixelCard>
        </div>
      )}
    </div>
  );
}
