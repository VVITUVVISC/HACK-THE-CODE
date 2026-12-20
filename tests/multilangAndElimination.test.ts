import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { normalizeOperator, normalizeRemainder, validateRound2DualAnswer } from '../server/round2Validator';
import { validateFinalSubmission, type HiddenTestCase } from '../server/safePythonEval';
import { checkRepair } from '../supabase/functions/_shared/guidedRepair';
import { repairBank } from '../supabase/functions/_shared/repairBank';

interface SeedQuestionSet {
  code: string;
  difficulty: string;
  programming_language: 'c' | 'java' | 'python';
  round1: { correct_answer: string };
  round2: { correct_answer: string; answer_type: string };
  round3: {
    target_line_number: number;
    expected_output: string;
    initial_code: string;
    corrected_code: string;
    guided_spec?: unknown;
    hidden_test_cases: HiddenTestCase[];
  };
}

describe('Round 2 neutral prompts, payload sanitization, and dual validator (Section 10A)', () => {
  it('normalizes whitespace, case, and equivalent operator aliases', () => {
    expect(normalizeOperator('  MODULO   Operator ')).toBe('%');
    expect(normalizeOperator(' % ')).toBe('%');
    expect(normalizeOperator('Logical AND')).toBe('&&');
    expect(normalizeRemainder(' Two ')).toBe('2');

    const ok = validateRound2DualAnswer({
      submittedOperator: '  Modulus ',
      submittedRemainder: ' 2 ',
      expectedOperators: ['%', 'modulo', 'modulus'],
      expectedRemainders: ['2', 'two'],
    });
    expect(ok.valid).toBe(true);
  });

  it('rejects partial correctness when either field is wrong', () => {
    const wrongOp = validateRound2DualAnswer({
      submittedOperator: '//',
      submittedRemainder: '2',
      expectedOperators: ['%', 'modulo'],
      expectedRemainders: ['2'],
    });
    const wrongRem = validateRound2DualAnswer({
      submittedOperator: '%',
      submittedRemainder: '1',
      expectedOperators: ['%', 'modulo'],
      expectedRemainders: ['2'],
    });
    expect(wrongOp.valid).toBe(false);
    expect(wrongRem.valid).toBe(false);
  });

  it('removes leaked placeholders/examples from Round2Page markup and sanitizes participant payloads', () => {
    const r2Src = fs.readFileSync(
      path.resolve(__dirname, '../src/pages/TreasureHunt/Round2Page.tsx'),
      'utf-8',
    );
    expect(r2Src).not.toContain('e.g. %');
    expect(r2Src).not.toContain('e.g. 2');
    expect(r2Src).not.toContain('operator_placeholder');
    expect(r2Src).not.toContain('second_placeholder');

    const edgeSrc = fs.readFileSync(
      path.resolve(__dirname, '../supabase/functions/get-attempt-state/index.ts'),
      'utf-8',
    );
    const localSrc = fs.readFileSync(path.resolve(__dirname, '../server/localApiPlugin.ts'), 'utf-8');
    for (const src of [edgeSrc, localSrc]) {
      expect(src).toContain('sanitizePuzzlePayload');
      expect(src).toContain("'operator_placeholder'");
      expect(src).toContain("'second_placeholder'");
      expect(src).toContain("'correct_answer'");
    }
  });
});

describe('30 easy multi-language question sets in TypeScript judge & Guided Repair', () => {
  const seedRaw = fs.readFileSync(path.join(process.cwd(), 'supabase', 'seed_data.json'), 'utf-8');
  const seed = JSON.parse(seedRaw) as { question_sets: SeedQuestionSet[] };

  it('contains 30 linked easy sets (10 C, 10 Java, 10 Python) verified end-to-end', () => {
    expect(seed.question_sets).toHaveLength(30);

    const cSets = seed.question_sets.filter((s) => s.programming_language === 'c');
    const javaSets = seed.question_sets.filter((s) => s.programming_language === 'java');
    const pySets = seed.question_sets.filter((s) => s.programming_language === 'python');
    expect(cSets).toHaveLength(10);
    expect(javaSets).toHaveLength(10);
    expect(pySets).toHaveLength(10);

    for (const qs of pySets) {
      const r3 = qs.round3;
      const buggyCheck = validateFinalSubmission(
        r3.initial_code,
        r3.expected_output,
        r3.expected_output,
        r3.hidden_test_cases,
      );
      expect(buggyCheck.passed, `${qs.code} initial buggy code unexpectedly passed`).toBe(false);

      const fixedCheck = validateFinalSubmission(
        r3.corrected_code,
        r3.expected_output,
        r3.expected_output,
        r3.hidden_test_cases,
      );
      expect(fixedCheck.passed, `${qs.code} corrected code failed: ${fixedCheck.error ?? ''}`).toBe(true);
      expect(fixedCheck.testResults.every((t) => t.passed)).toBe(true);

      const hardcodedCheck = validateFinalSubmission(
        `print("${r3.expected_output}")`,
        r3.expected_output,
        r3.expected_output,
        r3.hidden_test_cases,
      );
      expect(hardcodedCheck.passed).toBe(false);
    }

    for (const qs of [...cSets, ...javaSets]) {
      const r3 = qs.round3;
      const tmpl = repairBank.find((t) => t.id === qs.code && t.language === qs.programming_language);
      expect(tmpl, `Missing repairBank template for ${qs.code}`).toBeDefined();

      const buggyCheck = checkRepair({
        language: qs.programming_language as 'c' | 'java',
        question: { initial_code: r3.initial_code },
        submittedCode: r3.initial_code,
        submittedWord: r3.expected_output,
        expectedOutput: r3.expected_output,
        hiddenTestCases: r3.hidden_test_cases,
      });
      expect(buggyCheck.status, `${qs.code} buggy submit should fail`).toBe('failed');

      const fixedCheck = checkRepair({
        language: qs.programming_language as 'c' | 'java',
        question: { initial_code: r3.initial_code },
        submittedCode: r3.corrected_code,
        submittedWord: r3.expected_output,
        expectedOutput: r3.expected_output,
        hiddenTestCases: r3.hidden_test_cases,
      });
      expect(fixedCheck.status, `${qs.code} fixed submit failed: ${fixedCheck.error ?? ''}`).toBe('passed');
      expect(fixedCheck.mode).toBe('guided_validation');
    }
  });
});
