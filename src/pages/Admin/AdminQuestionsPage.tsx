import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Edit3, Plus, Power, Save, X } from 'lucide-react';
import { PixelButton } from '../../components/common/PixelButton';
import { PixelCard } from '../../components/common/PixelCard';
import { useEvent } from '../../context/EventContext';
import { apiClient } from '../../services/apiClient';
import type { Difficulty, QuestionAssignmentMode } from '../../types';

interface QuestionSetRow {
  id: string;
  code: string;
  name: string;
  difficulty: Difficulty;
  description: string;
  programming_language: string;
  is_active: boolean;
}

interface QuestionRow {
  id: string;
  question_set_id: string;
  round_number: number;
  title: string;
  description: string;
  image_url: string | null;
  puzzle_payload: Record<string, unknown>;
  answer_type: string;
  hint_text: string;
  hint_enabled: boolean;
  hint_penalty_override: number | null;
  points_override: number | null;
  incorrect_penalty_override: number | null;
  initial_code: string | null;
  language_variants?: Partial<Record<'c' | 'java' | 'python', { initial_code?: string }>>;
  programming_language: string;
  is_active: boolean;
}

interface AnswerRow {
  id: string;
  question_id: string;
  correct_answer: string;
  accepted_alternatives: string[];
  operator_answers?: string[];
  remainder_answers?: string[];
  clue_title: string;
  clue_text: string;
  explanation: string;
  corrected_code?: string;
  language_answers?: Partial<Record<'c' | 'java' | 'python', { corrected_code?: string }>>;
  expected_output?: string;
  hidden_test_cases?: Array<{ inputs: Record<string, unknown>; expected_output: string }>;
  target_line_number?: number;
}

interface EditorState {
  code: string;
  name: string;
  difficulty: Difficulty;
  description: string;
  is_active: boolean;
  r1Title: string;
  r1Desc: string;
  r1Answer: string;
  r1Alts: string;
  r1Hint: string;
  r1Clue: string;
  r1Points: string;
  r2Title: string;
  r2Desc: string;
  r2OperatorAlts: string;
  r2RemainderAlts: string;
  r2Hint: string;
  r2Clue: string;
  r2Points: string;
  r3Title: string;
  r3Desc: string;
  r3InitialPython: string;
  r3CorrectedPython: string;
  r3InitialC: string;
  r3CorrectedC: string;
  r3InitialJava: string;
  r3CorrectedJava: string;
  r3ExpectedOutput: string;
  r3TargetLine: string;
  r3Hint: string;
  r3HiddenTests: string;
  r3Points: string;
}

export function AdminQuestionsPage() {
  const { settings, refreshEvent } = useEvent();
  const [sets, setSets] = useState<QuestionSetRow[]>([]);
  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [answers, setAnswers] = useState<AnswerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [editorLangTab, setEditorLangTab] = useState<'python' | 'c' | 'java'>('python');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const [assignmentMode, setAssignmentMode] = useState<QuestionAssignmentMode>(
    settings?.question_assignment_mode ?? 'same',
  );
  const [selectedSetId, setSelectedSetId] = useState<string>(settings?.selected_question_set_id ?? '');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>(settings?.selected_difficulty ?? 'easy');

  const load = useCallback(async () => {
    try {
      const res = await apiClient.adminAction<{
        question_sets: QuestionSetRow[];
        questions: QuestionRow[];
        question_answers: AnswerRow[];
      }>('list_question_sets');
      setSets(res.question_sets);
      setQuestions(res.questions);
      setAnswers(res.question_answers);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (settings) {
      setAssignmentMode(settings.question_assignment_mode);
      setSelectedSetId(settings.selected_question_set_id ?? '');
      setSelectedDifficulty(settings.selected_difficulty ?? 'easy');
    }
  }, [settings]);

  const openEditorForSet = (qs: QuestionSetRow) => {
    const q1 = questions.find((q) => q.question_set_id === qs.id && q.round_number === 1);
    const q2 = questions.find((q) => q.question_set_id === qs.id && q.round_number === 2);
    const q3 = questions.find((q) => q.question_set_id === qs.id && q.round_number === 3);
    const a1 = answers.find((a) => a.question_id === q1?.id);
    const a2 = answers.find((a) => a.question_id === q2?.id);
    const a3 = answers.find((a) => a.question_id === q3?.id);

    const setLang = qs.programming_language?.toLowerCase();
    const initialTab: 'python' | 'c' | 'java' =
      setLang === 'c' ? 'c' : setLang === 'java' ? 'java' : 'python';

    setFeedback(null);
    setEditorLangTab(initialTab);
    setEditor({
      code: qs.code,
      name: qs.name,
      difficulty: qs.difficulty,
      description: qs.description,
      is_active: qs.is_active,
      r1Title: q1?.title ?? '',
      r1Desc: q1?.description ?? '',
      r1Answer: a1?.correct_answer ?? '',
      r1Alts: (a1?.accepted_alternatives ?? []).join(', '),
      r1Hint: q1?.hint_text ?? '',
      r1Clue: a1?.clue_text ?? '',
      r1Points: q1?.points_override !== null && q1?.points_override !== undefined ? String(q1.points_override) : '',
      r2Title: q2?.title ?? '',
      r2Desc: q2?.description ?? '',
      r2OperatorAlts: (a2?.operator_answers?.length ? a2.operator_answers : [a2?.correct_answer ?? '', ...(a2?.accepted_alternatives ?? [])]).filter(Boolean).join(', '),
      r2RemainderAlts: (a2?.remainder_answers ?? []).join(', '),
      r2Hint: q2?.hint_text ?? '',
      r2Clue: a2?.clue_text ?? '',
      r2Points: q2?.points_override !== null && q2?.points_override !== undefined ? String(q2.points_override) : '',
      r3Title: q3?.title ?? '',
      r3Desc: q3?.description ?? '',
      r3InitialPython:
        q3?.language_variants?.python?.initial_code ?? (initialTab === 'python' ? q3?.initial_code ?? '' : ''),
      r3CorrectedPython:
        a3?.language_answers?.python?.corrected_code ?? (initialTab === 'python' ? a3?.corrected_code ?? '' : ''),
      r3InitialC: q3?.language_variants?.c?.initial_code ?? (initialTab === 'c' ? q3?.initial_code ?? '' : ''),
      r3CorrectedC: a3?.language_answers?.c?.corrected_code ?? (initialTab === 'c' ? a3?.corrected_code ?? '' : ''),
      r3InitialJava: q3?.language_variants?.java?.initial_code ?? (initialTab === 'java' ? q3?.initial_code ?? '' : ''),
      r3CorrectedJava: a3?.language_answers?.java?.corrected_code ?? (initialTab === 'java' ? a3?.corrected_code ?? '' : ''),
      r3ExpectedOutput: a3?.expected_output ?? '',
      r3TargetLine: String(a3?.target_line_number ?? 1),
      r3Hint: q3?.hint_text ?? '',
      r3HiddenTests: JSON.stringify(a3?.hidden_test_cases ?? [], null, 2),
      r3Points: q3?.points_override !== null && q3?.points_override !== undefined ? String(q3.points_override) : '',
    });
  };

  const openBlankEditor = () => {
    setFeedback(null);
    setEditorLangTab('python');
    setEditor({
      code: `SET_${sets.length + 1}`,
      name: 'New Linked Challenge',
      difficulty: 'medium',
      description: 'Three linked rounds across C, Java, and Python.',
      is_active: true,
      r1Title: 'Round 1 Coordinate',
      r1Desc: 'Solve to reveal line number 4.',
      r1Answer: '4',
      r1Alts: '4, four',
      r1Hint: 'Count carefully.',
      r1Clue: 'Investigate Line Number 4',
      r1Points: '',
      r2Title: 'Round 2 Secret Concept',
      r2Desc: 'Which modulo operator and remainder identify indices 1, 3, 5?',
      r2OperatorAlts: '%, modulo, modulus, mod',
      r2RemainderAlts: '1, one',
      r2Hint: 'Divide odd indices by 2.',
      r2Clue: 'Use Modulo (%) with remainder 1',
      r2Points: '',
      r3Title: 'Round 3 Vault',
      r3Desc: 'Fix Line 4 to extract the hidden treasure word.',
      r3InitialPython: 'items = [1, 2, 3, 4]\nletters = "XGXM"\nfor i in range(len(items)):\n    if i % 2 == 0:\n        print(letters[i])',
      r3CorrectedPython: 'items = [1, 2, 3, 4]\nletters = "XGXM"\nfor i in range(len(items)):\n    if i % 2 == 1:\n        print(letters[i])',
      r3InitialC: '#include <stdio.h>\nint main(void) {\n    char letters[] = "XGXM";\n    for (int i = 0; i < 4; i++) { if (i % 2 == 0) printf("%c", letters[i]); }\n    return 0;\n}',
      r3CorrectedC: '#include <stdio.h>\nint main(void) {\n    char letters[] = "XGXM";\n    for (int i = 0; i < 4; i++) { if (i % 2 == 1) printf("%c", letters[i]); }\n    return 0;\n}',
      r3InitialJava: 'public class Main {\n    public static void main(String[] args) {\n        String letters = "XGXM";\n        for (int i = 0; i < 4; i++) if (i % 2 == 0) System.out.print(letters.charAt(i));\n    }\n}',
      r3CorrectedJava: 'public class Main {\n    public static void main(String[] args) {\n        String letters = "XGXM";\n        for (int i = 0; i < 4; i++) if (i % 2 == 1) System.out.print(letters.charAt(i));\n    }\n}',
      r3ExpectedOutput: 'GM',
      r3TargetLine: '4',
      r3Hint: 'Check line 4.',
      r3HiddenTests: '[{"inputs":{"letters":"XGXM"},"expected_output":"GM"}]',
      r3Points: '',
    });
  };

  const handleSaveEditor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    setSaving(true);
    setFeedback(null);
    try {
      const hiddenCases = JSON.parse(editor.r3HiddenTests || '[]');
      const opList = editor.r2OperatorAlts.split(',').map((s) => s.trim()).filter(Boolean);
      const remList = editor.r2RemainderAlts.split(',').map((s) => s.trim()).filter(Boolean);

      const payload = {
        question_set: {
          code: editor.code.trim().toUpperCase(),
          name: editor.name.trim(),
          difficulty: editor.difficulty,
          description: editor.description.trim(),
          programming_language: 'c,java,python',
          is_active: editor.is_active,
        },
        rounds: [
          {
            question: {
              round_number: 1,
              title: editor.r1Title,
              description: editor.r1Desc,
              puzzle_payload: { type: 'logic_steps' },
              answer_type: 'number',
              hint_text: editor.r1Hint,
              hint_enabled: true,
              points_override: editor.r1Points ? Number(editor.r1Points) : null,
              programming_language: 'c,java,python',
              is_active: true,
            },
            answer: {
              correct_answer: editor.r1Answer.trim(),
              accepted_alternatives: editor.r1Alts.split(',').map((s) => s.trim()).filter(Boolean),
              clue_title: 'CLUE 01 UNLOCKED',
              clue_text: editor.r1Clue.trim(),
              explanation: `Clue unlocked: ${editor.r1Clue.trim()}`,
            },
          },
          {
            question: {
              round_number: 2,
              title: editor.r2Title,
              description: editor.r2Desc,
              puzzle_payload: { type: 'dual_concept', operator_label: 'Operator', second_label: 'Required Remainder' },
              answer_type: 'dual',
              hint_text: editor.r2Hint,
              hint_enabled: true,
              points_override: editor.r2Points ? Number(editor.r2Points) : null,
              programming_language: 'c,java,python',
              is_active: true,
            },
            answer: {
              correct_answer: opList[0] ?? '%',
              accepted_alternatives: opList,
              operator_answers: opList,
              remainder_answers: remList,
              clue_title: 'CLUE 02 UNLOCKED',
              clue_text: editor.r2Clue.trim(),
              explanation: `Clue unlocked: ${editor.r2Clue.trim()}`,
            },
          },
          {
            question: {
              round_number: 3,
              title: editor.r3Title,
              description: editor.r3Desc,
              puzzle_payload: { type: 'code_debug' },
              answer_type: 'code',
              hint_text: editor.r3Hint,
              hint_enabled: true,
              points_override: editor.r3Points ? Number(editor.r3Points) : null,
              initial_code: editor.r3InitialPython,
              language_variants: {
                python: { initial_code: editor.r3InitialPython },
                c: { initial_code: editor.r3InitialC },
                java: { initial_code: editor.r3InitialJava },
              },
              programming_language: 'c,java,python',
              is_active: true,
            },
            answer: {
              correct_answer: editor.r3ExpectedOutput.trim(),
              accepted_alternatives: [editor.r3ExpectedOutput.trim().toLowerCase(), editor.r3ExpectedOutput.trim().toUpperCase()],
              clue_title: 'FINAL TREASURE',
              clue_text: `Output: ${editor.r3ExpectedOutput.trim()}`,
              corrected_code: editor.r3CorrectedPython,
              language_answers: {
                python: { corrected_code: editor.r3CorrectedPython },
                c: { corrected_code: editor.r3CorrectedC },
                java: { corrected_code: editor.r3CorrectedJava },
              },
              expected_output: editor.r3ExpectedOutput.trim(),
              hidden_test_cases: hiddenCases,
              target_line_number: Number(editor.r3TargetLine) || 1,
            },
          },
        ],
      };

      await apiClient.adminAction('save_question_set', payload);
      setFeedback({ type: 'ok', msg: `Question set ${editor.code} verified and saved!` });
      setEditor(null);
      await load();
    } catch (err) {
      setFeedback({ type: 'err', msg: err instanceof Error ? err.message : 'Failed to save question set.' });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAssignmentMode = async () => {
    setFeedback(null);
    try {
      await apiClient.adminAction('update_event_and_settings', {
        settings_patch: {
          question_assignment_mode: assignmentMode,
          selected_question_set_id: selectedSetId || null,
          selected_difficulty: assignmentMode === 'random_by_difficulty' ? selectedDifficulty : null,
        },
      });
      await refreshEvent();
      setFeedback({ type: 'ok', msg: 'Question assignment strategy updated!' });
    } catch (err) {
      setFeedback({ type: 'err', msg: err instanceof Error ? err.message : 'Update failed.' });
    }
  };

  if (loading) {
    return <div className="py-12 text-center font-display text-xs text-[#FFAB69]">LOADING QUESTION SETS...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold uppercase text-[#FFF4EA]">
            QUESTION &amp; ROUND MANAGEMENT
          </h1>
          <p className="mt-1 text-xs text-[#C8BDB5]">
            Manage linked 3-round question sets. Every set keeps Round 1, Round 2, and Round 3 synchronized.
          </p>
        </div>
        <PixelButton variant="primary" size="sm" onClick={openBlankEditor}>
          <Plus className="h-4 w-4" />
          <span>New Linked Set</span>
        </PixelButton>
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
        <h2 className="font-display text-xs font-bold uppercase text-[#FFAB69]">
          QUESTION SET ASSIGNMENT MODE
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <select
            value={assignmentMode}
            onChange={(e) => setAssignmentMode(e.target.value as QuestionAssignmentMode)}
            className="cyber-input rounded-xl px-3 py-2 text-xs"
          >
            <option value="same">Same Question Set for All</option>
            <option value="random">Random Question Set per Participant</option>
            <option value="random_by_difficulty">Random Within Difficulty</option>
          </select>

          {assignmentMode === 'same' && (
            <select
              value={selectedSetId}
              onChange={(e) => setSelectedSetId(e.target.value)}
              className="cyber-input rounded-xl px-3 py-2 text-xs md:col-span-2"
            >
              {sets.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.name} ({s.difficulty})
                </option>
              ))}
            </select>
          )}

          {assignmentMode === 'random_by_difficulty' && (
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value as Difficulty)}
              className="cyber-input rounded-xl px-3 py-2 text-xs md:col-span-2"
            >
              <option value="easy">Easy Sets</option>
              <option value="medium">Medium Sets</option>
              <option value="hard">Hard Sets</option>
            </select>
          )}

          <PixelButton variant="outline-green" size="sm" onClick={() => void handleSaveAssignmentMode()}>
            <Save className="h-3.5 w-3.5" />
            <span>Apply Mode</span>
          </PixelButton>
        </div>
      </PixelCard>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {sets.map((qs) => {
          const r3 = questions.find((q) => q.question_set_id === qs.id && q.round_number === 3);
          const a3 = answers.find((a) => a.question_id === r3?.id);
          const diffColor =
            qs.difficulty === 'easy'
              ? 'border-emerald-400/50 text-emerald-300'
              : qs.difficulty === 'medium'
                ? 'border-amber-400/50 text-amber-300'
                : 'border-[#FF5817]/60 text-[#FFAB69]';

          return (
            <PixelCard key={qs.id} className="flex flex-col justify-between gap-4 p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-xs font-bold text-[#FF8239]">{qs.code}</span>
                    <span className="rounded-md border border-[#FF8239]/40 bg-[#FF8239]/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#FFAB69]">
                      {qs.programming_language}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase ${diffColor}`}>
                      {qs.difficulty}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] ${
                        qs.is_active ? 'bg-emerald-400/15 text-emerald-300' : 'bg-[#241C17] text-[#C8BDB5]'
                      }`}
                    >
                      {qs.is_active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </div>
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-[#FFF4EA]">{qs.name}</h3>
                <p className="mt-1 text-xs text-[#C8BDB5]">{qs.description}</p>
                <div className="mt-3 flex flex-wrap gap-2 font-mono text-[11px] text-[#C8BDB5]">
                  <span className="rounded-lg bg-[#09090A] px-2.5 py-1">
                    Bug Line: <strong className="text-[#FFF4EA]">{a3?.target_line_number ?? '—'}</strong>
                  </span>
                  <span className="rounded-lg bg-[#09090A] px-2.5 py-1">
                    Treasure: <strong className="text-[#FFAB69]">{a3?.expected_output ?? '—'}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#09090A] px-2.5 py-1 text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>{a3?.hidden_test_cases?.length ?? 0} Hidden Tests</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[rgba(255,130,57,0.2)] pt-3">
                <PixelButton
                  variant="ghost"
                  size="sm"
                  onClick={async () => {
                    await apiClient.adminAction('toggle_question_set', { id: qs.id, is_active: !qs.is_active });
                    await load();
                  }}
                >
                  <Power className="h-3.5 w-3.5" />
                  <span>{qs.is_active ? 'Disable' : 'Enable'}</span>
                </PixelButton>
                <PixelButton variant="secondary" size="sm" onClick={() => openEditorForSet(qs)}>
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit 3 Rounds</span>
                </PixelButton>
              </div>
            </PixelCard>
          );
        })}
      </div>

      {editor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <PixelCard glow="orange" className="max-h-[92vh] w-full max-w-4xl overflow-y-auto p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#FFAB69]">
                LINKED QUESTION SET EDITOR: {editor.code}
              </h2>
              <button type="button" onClick={() => setEditor(null)}>
                <X className="h-5 w-5 text-[#C8BDB5]" />
              </button>
            </div>

            <form onSubmit={handleSaveEditor} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[#C8BDB5]">Set Code</label>
                  <input
                    required
                    value={editor.code}
                    onChange={(e) => setEditor({ ...editor, code: e.target.value })}
                    className="cyber-input w-full rounded-xl p-2.5 font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[#C8BDB5]">Set Name</label>
                  <input
                    required
                    value={editor.name}
                    onChange={(e) => setEditor({ ...editor, name: e.target.value })}
                    className="cyber-input w-full rounded-xl p-2.5"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[#C8BDB5]">Difficulty</label>
                  <select
                    value={editor.difficulty}
                    onChange={(e) => setEditor({ ...editor, difficulty: e.target.value as Difficulty })}
                    className="cyber-input w-full rounded-xl p-2.5"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-[rgba(255,130,57,0.22)] bg-[#100D0B] p-4">
                <p className="font-display text-[11px] font-bold text-[#FF8239]">ROUND 1 — LINE NUMBER CLUE</p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input placeholder="Title" value={editor.r1Title} onChange={(e) => setEditor({ ...editor, r1Title: e.target.value })} className="cyber-input rounded-xl p-2.5" />
                  <input placeholder="Correct Answer" value={editor.r1Answer} onChange={(e) => setEditor({ ...editor, r1Answer: e.target.value })} className="cyber-input rounded-xl p-2.5 font-mono" />
                  <input placeholder="Accepted Alternatives (comma separated)" value={editor.r1Alts} onChange={(e) => setEditor({ ...editor, r1Alts: e.target.value })} className="cyber-input rounded-xl p-2.5 font-mono" />
                  <input placeholder="Clue Reward Text" value={editor.r1Clue} onChange={(e) => setEditor({ ...editor, r1Clue: e.target.value })} className="cyber-input rounded-xl p-2.5" />
                </div>
                <textarea rows={2} placeholder="Round 1 Description" value={editor.r1Desc} onChange={(e) => setEditor({ ...editor, r1Desc: e.target.value })} className="cyber-input w-full rounded-xl p-2.5" />
                <input placeholder="Round 1 Hint" value={editor.r1Hint} onChange={(e) => setEditor({ ...editor, r1Hint: e.target.value })} className="cyber-input w-full rounded-xl p-2.5" />
              </div>

              <div className="space-y-3 rounded-2xl border border-[rgba(255,130,57,0.22)] bg-[#100D0B] p-4">
                <p className="font-display text-[11px] font-bold text-[#FFAB69]">ROUND 2 — DUAL CONCEPT CLUE (OPERATOR + REMAINDER)</p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input placeholder="Title" value={editor.r2Title} onChange={(e) => setEditor({ ...editor, r2Title: e.target.value })} className="cyber-input rounded-xl p-2.5" />
                  <input placeholder="Clue Reward Text" value={editor.r2Clue} onChange={(e) => setEditor({ ...editor, r2Clue: e.target.value })} className="cyber-input rounded-xl p-2.5" />
                  <input placeholder="Accepted Operators (comma separated)" value={editor.r2OperatorAlts} onChange={(e) => setEditor({ ...editor, r2OperatorAlts: e.target.value })} className="cyber-input rounded-xl p-2.5 font-mono" />
                  <input placeholder="Accepted Remainders / Target Values (comma separated)" value={editor.r2RemainderAlts} onChange={(e) => setEditor({ ...editor, r2RemainderAlts: e.target.value })} className="cyber-input rounded-xl p-2.5 font-mono" />
                </div>
                <textarea rows={2} placeholder="Round 2 Description" value={editor.r2Desc} onChange={(e) => setEditor({ ...editor, r2Desc: e.target.value })} className="cyber-input w-full rounded-xl p-2.5" />
                <input placeholder="Round 2 Hint" value={editor.r2Hint} onChange={(e) => setEditor({ ...editor, r2Hint: e.target.value })} className="cyber-input w-full rounded-xl p-2.5" />
              </div>

              <div className="space-y-3 rounded-2xl border border-[rgba(255,130,57,0.22)] bg-[#100D0B] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-display text-[11px] font-bold text-[#FF8239]">ROUND 3 — MULTI-LANGUAGE DEBUGGING CHALLENGE</p>
                  <div className="flex gap-1.5">
                    {(['python', 'c', 'java'] as const).map((langKey) => (
                      <button
                        key={langKey}
                        type="button"
                        onClick={() => setEditorLangTab(langKey)}
                        className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] uppercase ${
                          editorLangTab === langKey
                            ? 'border-[#FF8239] bg-[#FF8239]/20 text-[#FFAB69]'
                            : 'border-[rgba(255,130,57,0.25)] bg-[#09090A] text-[#C8BDB5]'
                        }`}
                      >
                        {langKey}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input placeholder="Title" value={editor.r3Title} onChange={(e) => setEditor({ ...editor, r3Title: e.target.value })} className="cyber-input rounded-xl p-2.5" />
                  <input placeholder="Expected Output" value={editor.r3ExpectedOutput} onChange={(e) => setEditor({ ...editor, r3ExpectedOutput: e.target.value })} className="cyber-input rounded-xl p-2.5 font-mono" />
                  <input placeholder="Target Bug Line #" value={editor.r3TargetLine} onChange={(e) => setEditor({ ...editor, r3TargetLine: e.target.value })} className="cyber-input rounded-xl p-2.5 font-mono" />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[#C8BDB5]">Initial Buggy Code ({editorLangTab.toUpperCase()})</label>
                    <textarea
                      rows={7}
                      value={
                        editorLangTab === 'python'
                          ? editor.r3InitialPython
                          : editorLangTab === 'c'
                            ? editor.r3InitialC
                            : editor.r3InitialJava
                      }
                      onChange={(e) => {
                        const v = e.target.value;
                        if (editorLangTab === 'python') setEditor({ ...editor, r3InitialPython: v });
                        else if (editorLangTab === 'c') setEditor({ ...editor, r3InitialC: v });
                        else setEditor({ ...editor, r3InitialJava: v });
                      }}
                      className="cyber-input w-full rounded-xl p-2.5 font-mono"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[#C8BDB5]">Corrected Reference Code ({editorLangTab.toUpperCase()})</label>
                    <textarea
                      rows={7}
                      value={
                        editorLangTab === 'python'
                          ? editor.r3CorrectedPython
                          : editorLangTab === 'c'
                            ? editor.r3CorrectedC
                            : editor.r3CorrectedJava
                      }
                      onChange={(e) => {
                        const v = e.target.value;
                        if (editorLangTab === 'python') setEditor({ ...editor, r3CorrectedPython: v });
                        else if (editorLangTab === 'c') setEditor({ ...editor, r3CorrectedC: v });
                        else setEditor({ ...editor, r3CorrectedJava: v });
                      }}
                      className="cyber-input w-full rounded-xl p-2.5 font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[#C8BDB5]">Hidden Test Cases (JSON)</label>
                  <textarea rows={3} value={editor.r3HiddenTests} onChange={(e) => setEditor({ ...editor, r3HiddenTests: e.target.value })} className="cyber-input w-full rounded-xl p-2.5 font-mono" />
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <PixelButton type="button" variant="ghost" size="sm" onClick={() => setEditor(null)}>
                  Cancel
                </PixelButton>
                <PixelButton type="submit" variant="primary" size="sm" disabled={saving}>
                  <Save className="h-4 w-4" />
                  <span>{saving ? 'Verifying & Saving...' : 'Verify & Save Set'}</span>
                </PixelButton>
              </div>
            </form>
          </PixelCard>
        </div>
      )}
    </div>
  );
}
