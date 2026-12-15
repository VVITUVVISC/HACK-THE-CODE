import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  injectCOrJavaInputs,
  runInConfiguredSandbox,
  validateCOrJavaSubmission,
  type GuidedValidationSpec,
} from '../server/cJavaSandbox';
import { normalizeOperator, normalizeRemainder, validateRound2DualAnswer } from '../server/round2Validator';
import { validateFinalSubmission, type HiddenTestCase } from '../server/safePythonEval';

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
    guided_spec?: GuidedValidationSpec;
    hidden_test_cases: HiddenTestCase[];
  };
}

describe('Round 2 dual operator + remainder validator (Section 10A)', () => {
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
});

describe('30 easy multi-language question sets in TypeScript judge & Guided Validator', () => {
  const seedRaw = fs.readFileSync(path.join(process.cwd(), 'supabase', 'seed_data.json'), 'utf-8');
  const seed = JSON.parse(seedRaw) as { question_sets: SeedQuestionSet[] };

  it('contains 30 linked easy sets (10 C, 10 Java, 10 Python) verified end-to-end', async () => {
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
      const guidedContext = {
        initialCode: r3.initial_code,
        targetLineNumber: r3.target_line_number,
        guidedSpec: r3.guided_spec!,
        defaultInputs: r3.hidden_test_cases[0]?.inputs,
      };

      const runPreview = await runInConfiguredSandbox({
        language: qs.programming_language as 'c' | 'java',
        code: r3.corrected_code,
        guidedContext,
      });
      expect(runPreview.status, `${qs.code} preview run failed`).toBe('ok');
      expect(runPreview.mode).toBe('guided_validation');
      expect(runPreview.stdout.trim()).toBe(r3.expected_output);

      const buggySubmit = await validateCOrJavaSubmission({
        language: qs.programming_language as 'c' | 'java',
        submittedCode: r3.initial_code,
        submittedWord: r3.expected_output,
        expectedOutput: r3.expected_output,
        hiddenTestCases: r3.hidden_test_cases,
        guidedContext,
      });
      expect(buggySubmit.status, `${qs.code} buggy submit should fail`).toBe('failed');

      const fixedSubmit = await validateCOrJavaSubmission({
        language: qs.programming_language as 'c' | 'java',
        submittedCode: r3.corrected_code,
        submittedWord: r3.expected_output,
        expectedOutput: r3.expected_output,
        hiddenTestCases: r3.hidden_test_cases,
        guidedContext,
      });
      expect(fixedSubmit.status, `${qs.code} fixed submit failed: ${fixedSubmit.error ?? ''}`).toBe('passed');
      expect(fixedSubmit.mode).toBe('guided_validation');

      const wrongWordSubmit = await validateCOrJavaSubmission({
        language: qs.programming_language as 'c' | 'java',
        submittedCode: r3.corrected_code,
        submittedWord: 'WRONGWORD',
        expectedOutput: r3.expected_output,
        hiddenTestCases: r3.hidden_test_cases,
        guidedContext,
      });
      expect(wrongWordSubmit.status).toBe('failed');
    }
  });
});

describe('C/Java sandbox isolation & honest unconfigured reporting', () => {
  it('injects hidden test arrays and strings into C and Java sources cleanly', () => {
    const cSrc = '#include <stdio.h>\nint main(void) {\n    char data[] = "AXGBYOCZLDWD";\n    return 0;\n}';
    const javaSrc = 'public class Main {\n    public static void main(String[] args) {\n        int[] codes = {1, 2};\n    }\n}';
    expect(injectCOrJavaInputs(cSrc, 'c', { data: 'XXCXXOXXIXNN' })).toContain('char data[] = "XXCXXOXXIXNN";');
    expect(injectCOrJavaInputs(javaSrc, 'java', { codes: [5, 7] })).toContain('int[] codes = {5, 7};');
  });

  it('returns unconfigured status instead of faking compilation when no sandbox URL is provided', async () => {
    const runRes = await runInConfiguredSandbox({
      language: 'c',
      code: '#include <stdio.h>\nint main(void){return 0;}',
    });
    expect(runRes.configured).toBe(false);
    expect(runRes.status).toBe('unconfigured');

    const submitRes = await validateCOrJavaSubmission({
      language: 'java',
      submittedCode: 'public class Main { public static void main(String[] args) { for(int i=0;i<1;i++){} } }',
      submittedWord: 'GOLD',
      expectedOutput: 'GOLD',
      hiddenTestCases: [],
    });
    expect(submitRes.status).toBe('service_unavailable');
  });
});
