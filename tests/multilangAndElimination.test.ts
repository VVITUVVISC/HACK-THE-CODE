import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  injectCOrJavaInputs,
  runInConfiguredSandbox,
  validateCOrJavaSubmission,
} from '../server/cJavaSandbox';
import { normalizeOperator, normalizeRemainder, validateRound2DualAnswer } from '../server/round2Validator';
import { validateFinalSubmission, type HiddenTestCase } from '../server/safePythonEval';

interface SeedQuestionSet {
  code: string;
  difficulty: string;
  round1: { correct_answer: string };
  round2: { operator_answers: string[]; remainder_answers: string[] };
  round3: {
    target_line_number: number;
    expected_output: string;
    variants: {
      c: { initial_code: string; corrected_code: string };
      java: { initial_code: string; corrected_code: string };
      python: { initial_code: string; corrected_code: string };
    };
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

describe('10 multi-language question sets in TypeScript judge', () => {
  const seedRaw = fs.readFileSync(path.join(process.cwd(), 'supabase', 'seed_data.json'), 'utf-8');
  const seed = JSON.parse(seedRaw) as { question_sets: SeedQuestionSet[] };

  it('contains 10 linked sets with matching C/Java/Python target lines and verified Python solutions', () => {
    expect(seed.question_sets).toHaveLength(10);

    for (const qs of seed.question_sets) {
      const r3 = qs.round3;
      const py = r3.variants.python;

      const buggyCheck = validateFinalSubmission(
        py.initial_code,
        r3.expected_output,
        r3.expected_output,
        r3.hidden_test_cases,
      );
      expect(buggyCheck.passed, `${qs.code} initial buggy code unexpectedly passed`).toBe(false);

      const fixedCheck = validateFinalSubmission(
        py.corrected_code,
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
