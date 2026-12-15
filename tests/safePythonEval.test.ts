import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { executeRestrictedPython, validateFinalSubmission, type HiddenTestCase } from '../server/safePythonEval';

const seedData = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../supabase/seed_data.json'), 'utf-8'),
) as {
  question_sets: Array<{
    code: string;
    difficulty: string;
    programming_language: string;
    round3: {
      initial_code: string;
      corrected_code: string;
      expected_output: string;
      hidden_test_cases: HiddenTestCase[];
    };
  }>;
};

describe('Restricted Python Evaluator & Hidden Test Validator', () => {
  it('validates all 10 Python easy question sets: corrected passes hidden tests, buggy fails', () => {
    const pythonSets = seedData.question_sets.filter(
      (qs) => qs.programming_language === 'python' && qs.difficulty === 'easy',
    );
    expect(pythonSets).toHaveLength(10);

    for (const qs of pythonSets) {
      const r3 = qs.round3;
      const buggyRes = validateFinalSubmission(
        r3.initial_code,
        r3.expected_output,
        r3.expected_output,
        r3.hidden_test_cases,
      );
      expect(buggyRes.passed, `${qs.code} buggy code should fail`).toBe(false);

      const fixedRes = validateFinalSubmission(
        r3.corrected_code,
        r3.expected_output,
        r3.expected_output,
        r3.hidden_test_cases,
      );
      expect(fixedRes.passed, `${qs.code} corrected code failed: ${fixedRes.error}`).toBe(true);
      expect(fixedRes.stdout).toBe(r3.expected_output);
    }
  });

  it('rejects hardcoded print("GOLD") cheat attempts', () => {
    const setA = seedData.question_sets[0].round3;
    const cheat = validateFinalSubmission(
      'print("GOLD")',
      'GOLD',
      setA.expected_output,
      setA.hidden_test_cases,
    );
    expect(cheat.passed).toBe(false);
    expect(cheat.error).toBeTruthy();
  });

  it('rejects hardcoded output inside a dummy if block via hidden test cases', () => {
    const setA = seedData.question_sets[0].round3;
    const sneakCheat = validateFinalSubmission(
      'crates = [4, 6]\nif len(crates) > 0:\n    print("GOLD")',
      'GOLD',
      setA.expected_output,
      setA.hidden_test_cases,
    );
    expect(sneakCheat.passed).toBe(false);
  });

  it('terminates infinite loops safely without hanging', () => {
    const res = executeRestrictedPython('while True:\n    x = 1\nprint("DONE")', undefined, 200);
    expect(res.error).toContain('TimeoutError');
  });

  it('blocks forbidden imports and dunder access', () => {
    const res = executeRestrictedPython('import os\nprint(os.getcwd())');
    expect(res.error).toContain('SecurityError');
  });
});
