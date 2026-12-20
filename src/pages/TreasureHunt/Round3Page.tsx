import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Editor, { type BeforeMount } from '@monaco-editor/react';
import {
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Lightbulb,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Terminal,
  XCircle,
} from 'lucide-react';
import { PixelButton } from '../../components/common/PixelButton';
import { PixelCard } from '../../components/common/PixelCard';
import {
  SingleAttemptWarningBanner,
  SubmitConfirmModal,
} from '../../components/competition/SubmitConfirmModal';
import { useParticipant } from '../../context/ParticipantContext';
import { usePyodideRunner } from '../../hooks/usePyodideRunner';
import { ApiError, apiClient } from '../../services/apiClient';
import type { CompetitionLanguage } from '../../types';
import { CompetitionShell } from './CompetitionShell';

const handleBeforeMount: BeforeMount = (monaco) => {
  monaco.editor.defineTheme('arena-orange-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '8B7E74', fontStyle: 'italic' },
      { token: 'keyword', foreground: 'FF8239', fontStyle: 'bold' },
      { token: 'string', foreground: 'FFAB69' },
      { token: 'number', foreground: 'FFD5B0' },
    ],
    colors: {
      'editor.background': '#09090A',
      'editor.foreground': '#FFF4EA',
      'editorLineNumber.foreground': '#FF8239',
      'editorLineNumber.activeForeground': '#FFAB69',
      'editorCursor.foreground': '#FF8239',
      'editor.lineHighlightBackground': '#191512',
      'editor.selectionBackground': '#FF823933',
    },
  });
};

const FILE_BY_LANG: Record<CompetitionLanguage, string> = {
  c: 'vault_challenge.c',
  java: 'Main.java',
  python: 'vault_challenge.py',
};

const LABEL_BY_LANG: Record<CompetitionLanguage, string> = {
  c: 'C Programming',
  java: 'Java',
  python: 'Python',
};

export function Round3Page() {
  const { state, refreshState } = useParticipant();
  const navigate = useNavigate();

  const lang = (state?.attempt?.selected_language ?? 'python') as CompetitionLanguage;
  const isPython = lang === 'python';
  const { runCode, running: pyRunning, runtimeReady, runtimeError } = usePyodideRunner(isPython);

  const question = state?.questions?.find((q) => q.round_number === 3);
  const roundProgress = state?.rounds?.find((r) => r.round_number === 3);
  const clue1 = state?.clues?.find((c) => c.round_number === 1);
  const clue2 = state?.clues?.find((c) => c.round_number === 2);

  const attemptId = state?.attempt?.id ?? '';
  const draftKey = attemptId ? `htc_r3_draft_${attemptId}_${lang}` : '';

  const [code, setCode] = useState('');
  const [treasureWord, setTreasureWord] = useState('');
  const [editorHeight, setEditorHeight] = useState<number>(340);

  const [remoteRunning, setRemoteRunning] = useState(false);
  const [checkedCode, setCheckedCode] = useState<string | null>(null);
  const [terminalOut, setTerminalOut] = useState<string>('');
  const [terminalErr, setTerminalErr] = useState<string | null>(null);
  const [pendingReviewMsg, setPendingReviewMsg] = useState<string | null>(null);
  const isPendingReview =
    Boolean(pendingReviewMsg) || roundProgress?.submission_status === 'pending_review';

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<
    Array<{ caseIndex: number; passed: boolean; actual: string; expected: string; error?: string }>
  >([]);
  const pendingSubmissionIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!question?.initial_code) return;
    const savedDraft = draftKey ? sessionStorage.getItem(draftKey) : null;
    if (!code) {
      setCode(savedDraft || question.initial_code);
    }
  }, [question?.initial_code, draftKey, code]);

  const handleCodeChange = (val: string) => {
    setCode(val);
    setCheckedCode(null);
    pendingSubmissionIdRef.current = null;
    if (draftKey) {
      sessionStorage.setItem(draftKey, val);
    }
  };

  const handleRunCode = async () => {
    setTerminalErr(null);
    if (isPython) {
      setTerminalOut('Running Python in isolated Web Worker...');
      const res = await runCode(code);
      setTerminalOut(res.stdout || '(no stdout)');
      setTerminalErr(res.stderr || res.error || null);
      return;
    }

    setCheckedCode(null);
    setRemoteRunning(true);
    setTerminalOut(`Checking ${LABEL_BY_LANG[lang]}...`);
    try {
      const res = await apiClient.executeCode(lang, code);
      if (res.status === 'unconfigured') {
        setTerminalOut('');
        setTerminalErr(
          res.message || 'Guided validation unavailable. Please contact an organizer.',
        );
      } else if (res.status === 'ok') {
        setCheckedCode(code);
        setTerminalOut(res.stdout || '(no stdout)');
        setTerminalErr(res.stderr || res.compiler_output || null);
      } else {
        setTerminalOut(res.stdout || '');
        setTerminalErr(res.message || res.stderr || res.compiler_output || 'Validation failed.');
      }
    } catch (err) {
      setTerminalOut('');
      setTerminalErr(err instanceof Error ? err.message : 'Unable to reach code validation service.');
    } finally {
      setRemoteRunning(false);
    }
  };

  const handleResetCode = () => {
    if (question?.initial_code) {
      setCode(question.initial_code);
      setCheckedCode(null);
      if (draftKey) sessionStorage.removeItem(draftKey);
      pendingSubmissionIdRef.current = null;
      setTerminalOut('');
      setTerminalErr(null);
      setSubmitError(null);
      setPendingReviewMsg(null);
      setTestResults([]);
    }
  };

  const handleOpenConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!code.trim()) {
      setSubmitError('Code editor cannot be empty.');
      return;
    }
    if (!isPython && !isPendingReview && checkedCode !== code) {
      setSubmitError('Use Check Fix on this code before submitting.');
      return;
    }
    if (!treasureWord.trim()) {
      setSubmitError(
        isPython
          ? 'Run your repaired code and enter the Secret Treasure Word before submitting.'
          : 'Check your repair and enter the Secret Treasure Word before submitting.',
      );
      return;
    }
    if (!pendingSubmissionIdRef.current) {
      pendingSubmissionIdRef.current = crypto.randomUUID();
    }
    setConfirmOpen(true);
  };

  const handleConfirmSubmission = async () => {
    setSubmitError(null);
    setPendingReviewMsg(null);
    setSubmitting(true);
    const submissionId = pendingSubmissionIdRef.current ?? crypto.randomUUID();
    pendingSubmissionIdRef.current = submissionId;

    try {
      const res = await apiClient.submitFinalCode(code, treasureWord.trim(), submissionId);
      setTestResults(res.test_results ?? []);
      if (res.stdout !== undefined) setTerminalOut(res.stdout || '(no stdout)');
      await refreshState();
      setConfirmOpen(false);
      pendingSubmissionIdRef.current = null;

      if (res.eliminated) {
        navigate('/result', { replace: true });
        return;
      }
      if (res.passed) {
        if (draftKey) sessionStorage.removeItem(draftKey);
        navigate('/hunt/congratulations', { replace: true });
        return;
      }
      setSubmitError(res.error || res.message || 'Submission could not be verified.');
    } catch (err) {
      await refreshState();
      if (err instanceof ApiError && err.payload?.expired) {
        setConfirmOpen(false);
        navigate('/result', { replace: true });
        return;
      }
      if (err instanceof ApiError && (err.payload?.pending_review || err.statusCode === 503)) {
        setConfirmOpen(false);
        setPendingReviewMsg(
          err.message ||
            'The execution sandbox was interrupted. Your submission snapshot is saved safely without elimination or penalty — you may retry once service resumes or alert organizers.',
        );
        return;
      }
      setConfirmOpen(false);
      setSubmitError(
        err instanceof Error
          ? `${err.message} (No false elimination issued — retry submitting this snapshot.)`
          : 'Network error while verifying submission. Please retry.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isRunningPreview = isPython ? pyRunning : remoteRunning;

  return (
    <CompetitionShell roundNumber={3}>
      {({ openHintModal }) => (
        <div className="mx-auto max-w-7xl space-y-4 overflow-x-hidden px-3 py-4 sm:px-6 sm:py-5">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left Panel on Desktop / Sections 1 & 2 on Mobile: Question then Collected Clues */}
            <div className="space-y-4 lg:col-span-5">
              <PixelCard glow="orange" className="space-y-4 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#FF8239]">
                        ROUND 03 — THE FINAL VAULT
                      </span>
                      <span className="rounded-md border border-[#FF8239]/50 bg-[#FF8239]/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#FFAB69]">
                        {LABEL_BY_LANG[lang]}
                      </span>
                    </div>
                    <h1 className="mt-1 font-display text-lg font-bold text-[#FFF4EA] sm:text-xl">
                      {question?.title ?? 'Unlock the Final Vault'}
                    </h1>
                  </div>
                  <div className="flex items-center gap-2">
                    {question?.hint_enabled !== false && (
                      <PixelButton variant="secondary" size="sm" disabled={submitting} onClick={openHintModal}>
                        <Lightbulb className="h-4 w-4 text-amber-400" />
                        <span>Hint</span>
                      </PixelButton>
                    )}
                  </div>
                </div>

                {/* 1. Question */}
                <p className="whitespace-pre-line text-sm leading-relaxed text-[#C8BDB5]">
                  {question?.description}
                </p>

                {/* 2. Collected Clues (always visible cleanly above editor on mobile) */}
                <div className="space-y-2.5 border-t border-[rgba(255,130,57,0.2)] pt-4">
                  <p className="font-display text-[10px] font-bold uppercase tracking-widest text-[#FFAB69]">
                    YOUR COLLECTED CLUES
                  </p>
                  <div className="rounded-xl border border-[#FF8239]/50 bg-[#FF8239]/10 p-3">
                    <p className="font-mono text-[11px] font-bold text-[#FF8239]">CLUE 01 (LOCATION)</p>
                    <p className="mt-0.5 text-sm font-semibold text-[#FFF4EA]">
                      {clue1?.clue_text ?? 'Clue 1'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#FFAB69]/50 bg-[#FFAB69]/10 p-3">
                    <p className="font-mono text-[11px] font-bold text-[#FFAB69]">CLUE 02 (CONCEPT)</p>
                    <p className="mt-0.5 text-sm font-semibold text-[#FFF4EA]">
                      {clue2?.clue_text ?? 'Clue 2'}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-[rgba(255,130,57,0.2)] bg-[#09090A] p-3.5 text-xs text-[#C8BDB5]">
                  <p className="font-semibold text-[#FFF4EA]">Mission Instructions:</p>
                  <ol className="mt-1.5 list-inside list-decimal space-y-1">
                    <li>Locate the line from Clue 01 and repair the bug using Clue 02.</li>
                    <li>
                      {isPython ? (
                        <>
                          Use <span className="text-[#FFAB69]">Run Code</span> freely to test output before submitting.
                        </>
                      ) : (
                        <>
                          Change only the faulty line. <span className="text-[#FFAB69]">Check Fix</span> compares your
                          solution with the approved repair and calculates the puzzle result without compiling.
                        </>
                      )}
                    </li>
                    <li>Enter the exact Secret Treasure Word printed by the repaired code.</li>
                    <li>Review carefully before confirming — one wrong official submission ends the hunt.</li>
                  </ol>
                </div>
              </PixelCard>
            </div>

            {/* Right Panel: Multi-Language Monaco Editor + Terminal + Official Submit */}
            <div className="flex flex-col space-y-4 lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-[#FF8239]/55 bg-[#09090A] shadow-[0_0_26px_rgba(255,130,57,0.16)]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(255,130,57,0.22)] bg-[#100D0B] px-3 py-2.5 sm:px-4">
                  <div className="flex items-center gap-2 font-mono text-xs text-[#C8BDB5]">
                    <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#FF8239]" />
                    <span>{FILE_BY_LANG[lang]}</span>
                    <span className="text-[#FF8239]/40">|</span>
                    {isPython ? (
                      <span className={runtimeReady ? 'text-emerald-400' : 'text-amber-300'}>
                        {runtimeError ? 'Pyodide offline' : runtimeReady ? 'Python Ready' : 'Loading Python...'}
                      </span>
                    ) : (
                      <span className="text-[#FFAB69]">{LABEL_BY_LANG[lang]} Guided Validation</span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Editor height"
                      value={editorHeight}
                      onChange={(e) => setEditorHeight(Number(e.target.value))}
                      className="hidden shrink-0 rounded-lg border border-[rgba(255,130,57,0.3)] bg-[#09090A] px-2 py-1 font-mono text-[11px] text-[#C8BDB5] sm:inline-block"
                    >
                      <option value={300}>300px</option>
                      <option value={340}>340px</option>
                      <option value={460}>460px</option>
                    </select>
                    <PixelButton variant="ghost" size="sm" disabled={submitting} onClick={handleResetCode}>
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset Code</span>
                    </PixelButton>
                    <PixelButton
                      variant="outline-green"
                      size="sm"
                      onClick={handleRunCode}
                      disabled={isRunningPreview || submitting}
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>
                        {isRunningPreview
                          ? isPython
                            ? 'Running...'
                            : 'Checking...'
                          : isPython
                            ? 'Run Code'
                            : 'Check Fix'}
                      </span>
                    </PixelButton>
                  </div>
                </div>

                <div className="w-full bg-[#09090A]" style={{ height: `${editorHeight}px` }}>
                  <Editor
                    height={`${editorHeight}px`}
                    language={lang}
                    theme="arena-orange-dark"
                    beforeMount={handleBeforeMount}
                    value={code}
                    onChange={(val) => !submitting && handleCodeChange(val ?? '')}
                    options={{
                      readOnly: submitting,
                      minimap: { enabled: false },
                      fontSize: 14,
                      fontFamily: "'JetBrains Mono', monospace",
                      lineNumbers: 'on',
                      matchBrackets: 'always',
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      tabSize: 4,
                    }}
                  />
                </div>
              </div>

              {/* Bottom Terminal & Final Submission */}
              <PixelCard className="space-y-4 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold text-[#FFAB69]">
                  <div className="flex items-center gap-2">
                    <Terminal className="h-4 w-4 text-[#FF8239]" />
                    <span>TERMINAL OUTPUT</span>
                  </div>
                  {!isPython && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/45 bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                      <ShieldCheck className="h-3 w-3" />
                      Guided puzzle result
                    </span>
                  )}
                </div>

                <pre className="max-h-36 overflow-auto rounded-xl border border-[rgba(255,130,57,0.22)] bg-[#09090A] p-3.5 font-mono text-sm text-[#FFF4EA]">
                  {terminalOut || `# Click "${isPython ? 'Run Code' : 'Check Fix'}" to test your ${LABEL_BY_LANG[lang]} solution...`}
                </pre>

                {terminalErr && (
                  <pre className="max-h-32 overflow-auto whitespace-pre-wrap rounded-xl border border-[#FF5757]/60 bg-[#FF5757]/10 p-3 font-mono text-xs text-[#FF5757]">
                    {terminalErr}
                  </pre>
                )}

                {testResults.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {testResults.map((tr) => (
                      <div
                        key={tr.caseIndex}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs ${
                          tr.passed
                            ? 'border-emerald-400/50 bg-emerald-400/10 text-emerald-300'
                            : 'border-[#FF5757]/60 bg-[#FF5757]/10 text-[#FF5757]'
                        }`}
                      >
                        {tr.passed ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                        <span>Hidden Test #{tr.caseIndex}</span>
                      </div>
                    ))}
                  </div>
                )}

                {(pendingReviewMsg || roundProgress?.submission_status === 'pending_review') && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/60 bg-amber-400/12 p-3 text-xs text-amber-200">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <span>
                      {pendingReviewMsg ??
                        'Your previous official submission snapshot was preserved without penalty after a compiler interruption. Click Submit Final Answer to retry grading your saved snapshot.'}
                    </span>
                  </div>
                )}

                <form onSubmit={handleOpenConfirm} className="space-y-3 border-t border-[rgba(255,130,57,0.2)] pt-4">
                  <SingleAttemptWarningBanner previewLabel={isPython ? 'Run Code' : 'Check Fix'} />

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                      <KeyRound className="absolute left-3.5 top-3.5 h-4 w-4 text-[#FF8239]" />
                      <input
                        type="text"
                        value={treasureWord}
                        disabled={submitting}
                        onChange={(e) => {
                          pendingSubmissionIdRef.current = null;
                          setTreasureWord(e.target.value.toUpperCase());
                        }}
                        placeholder="ENTER SECRET TREASURE WORD..."
                        className="cyber-input min-h-[48px] w-full rounded-xl py-2.5 pl-10 pr-4 font-mono text-sm uppercase tracking-wider"
                      />
                    </div>
                    <PixelButton
                      type="submit"
                      variant="primary"
                      size="md"
                      disabled={submitting}
                      className="min-h-[48px] justify-center"
                    >
                      <Send className="h-4 w-4" />
                      <span>{submitting ? 'Checking your submission…' : 'Submit Final Answer'}</span>
                    </PixelButton>
                  </div>

                  {submitError && (
                    <div className="rounded-xl border border-[#FF5757]/60 bg-[#FF5757]/12 p-3 text-xs text-[#FF5757]">
                      {submitError}
                    </div>
                  )}
                </form>
              </PixelCard>
            </div>
          </div>

          <SubmitConfirmModal
            open={confirmOpen}
            submitting={submitting}
            roundNumber={3}
            summaryText={`Language: ${LABEL_BY_LANG[lang]} | Secret Treasure Word: ${treasureWord.trim()}`}
            onReview={() => setConfirmOpen(false)}
            onConfirm={handleConfirmSubmission}
          />
        </div>
      )}
    </CompetitionShell>
  );
}
