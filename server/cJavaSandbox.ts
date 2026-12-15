export type SandboxLanguage = 'c' | 'java';

export interface GuidedValidationSpec {
  kind: 'arith_gate' | 'cmp_if' | 'cmp_diff_if' | 'even_odd_sum' | 'loop_sum' | 'var_assign';
  lhs?: string;
  rhs?: string;
  result_var?: string;
  threshold_op?: string;
  threshold?: number;
  prefix: string;
  mult?: number;
  offset_var?: string;
  offset_add?: number;
  diff_a?: string;
  diff_b?: string;
  arr_var?: string;
  target_rem?: number;
  limit_var?: string;
  base_var?: string;
  delta_var?: string;
  fail_output?: string;
}

export interface GuidedContext {
  initialCode: string;
  targetLineNumber: number;
  guidedSpec: GuidedValidationSpec;
  defaultInputs?: Record<string, unknown>;
}

export interface SandboxExecutionResult {
  configured: boolean;
  mode?: 'sandbox' | 'guided_validation';
  status: 'ok' | 'compile_error' | 'runtime_error' | 'timeout' | 'unconfigured' | 'service_error';
  stdout: string;
  stderr: string;
  compiler_output?: string;
  message?: string;
}

export interface SandboxValidationResult {
  status: 'passed' | 'failed' | 'service_unavailable';
  mode?: 'sandbox' | 'guided_validation';
  stdout: string;
  error?: string;
  reasonCode?: string;
  testResults: Array<{
    caseIndex: number;
    passed: boolean;
    actual: string;
    expected: string;
    error?: string;
  }>;
}

const MAX_OUTPUT_CHARS = 4096;

function truncateOutput(text: string): string {
  if (!text) return '';
  return text.length > MAX_OUTPUT_CHARS ? `${text.slice(0, MAX_OUTPUT_CHARS)}\n[output truncated]` : text;
}

export function injectCOrJavaInputs(
  code: string,
  language: SandboxLanguage,
  inputs: Record<string, unknown>,
): string {
  const lines = code.replace(/\r\n/g, '\n').split('\n');
  return lines
    .map((line) => {
      const indentMatch = line.match(/^(\s*)/);
      const indent = indentMatch ? indentMatch[1] : '';
      const trimmed = line.trim();

      for (const [key, val] of Object.entries(inputs)) {
        if (language === 'c') {
          if (typeof val === 'string' && new RegExp(`^char\\s+${key}\\s*\\[\\s*\\]\\s*=`).test(trimmed)) {
            return `${indent}char ${key}[] = ${JSON.stringify(val)};`;
          }
          if (Array.isArray(val) && new RegExp(`^int\\s+${key}\\s*\\[\\s*\\]\\s*=`).test(trimmed)) {
            return `${indent}int ${key}[] = {${val.map((v) => Number(v)).join(', ')}};`;
          }
          if (typeof val === 'number' && new RegExp(`^int\\s+${key}\\s*=`).test(trimmed)) {
            return `${indent}int ${key} = ${val};`;
          }
        } else {
          if (typeof val === 'string' && new RegExp(`^String\\s+${key}\\s*=`).test(trimmed)) {
            return `${indent}String ${key} = ${JSON.stringify(val)};`;
          }
          if (Array.isArray(val) && new RegExp(`^int\\s*\\[\\s*\\]\\s+${key}\\s*=`).test(trimmed)) {
            return `${indent}int[] ${key} = {${val.map((v) => Number(v)).join(', ')}};`;
          }
          if (typeof val === 'number' && new RegExp(`^int\\s+${key}\\s*=`).test(trimmed)) {
            return `${indent}int ${key} = ${val};`;
          }
        }
      }
      return line;
    })
    .join('\n');
}

export function hasRequiredControlFlow(code: string): boolean {
  return /\bfor\b|\bwhile\b|\bif\b/.test(code) || /\+=|-=|\*=/.test(code);
}

function evalNumOp(a: number, op: string, b: number): number {
  switch (op) {
    case '+':
      return a + b;
    case '-':
      return a - b;
    case '*':
      return a * b;
    case '/':
      if (b === 0) throw new Error('ArithmeticException: division by zero');
      return Math.trunc(a / b);
    case '%':
      if (b === 0) throw new Error('ArithmeticException: modulo by zero');
      return ((a % b) + b) % b;
    default:
      throw new Error(`Unsupported arithmetic operator: ${op}`);
  }
}

function evalCmpOp(a: number, op: string, b: number): boolean {
  switch (op) {
    case '>':
      return a > b;
    case '<':
      return a < b;
    case '>=':
      return a >= b;
    case '<=':
      return a <= b;
    case '==':
      return a === b;
    case '!=':
      return a !== b;
    default:
      throw new Error(`Unsupported comparison operator: ${op}`);
  }
}

function flipCmpOp(op: string): string {
  switch (op) {
    case '>':
      return '<';
    case '<':
      return '>';
    case '>=':
      return '<=';
    case '<=':
      return '>=';
    default:
      return op;
  }
}

/**
 * Restricted server-side evaluator used in Guided Validation Mode when no external
 * C/Java compiler service (PISTON_URL / JUDGE0_URL) is configured.
 * Strictly validates that only the designated faulty line changed, rejects arbitrary
 * hacks or hardcoded printouts, parses the expression without eval(), and computes output.
 */
export function evaluateGuidedCOrJava(params: {
  submittedCode: string;
  guidedContext: GuidedContext;
  inputs?: Record<string, unknown>;
}): { ok: boolean; stdout: string; error?: string } {
  const { submittedCode, guidedContext, inputs } = params;
  const subLines = submittedCode.replace(/\r\n/g, '\n').split('\n');
  const initLines = guidedContext.initialCode.replace(/\r\n/g, '\n').split('\n');
  const targetIdx = guidedContext.targetLineNumber - 1;

  if (subLines.length !== initLines.length) {
    return {
      ok: false,
      stdout: '',
      error: `Guided Validation Error: Keep the original line structure (${initLines.length} lines) and edit only Line ${guidedContext.targetLineNumber}.`,
    };
  }

  for (let i = 0; i < initLines.length; i++) {
    if (i === targetIdx) continue;
    if (subLines[i].trim() !== initLines[i].trim()) {
      return {
        ok: false,
        stdout: '',
        error: `Guided Validation Error: Line ${i + 1} was modified. Only Line ${guidedContext.targetLineNumber} should be edited.`,
      };
    }
  }

  const editedLine = subLines[targetIdx]?.trim() ?? '';
  const origLine = initLines[targetIdx]?.trim() ?? '';
  const spec = guidedContext.guidedSpec;
  const vals = inputs ?? guidedContext.defaultInputs ?? {};

  if (!editedLine) {
    return { ok: false, stdout: '', error: `Syntax Error on Line ${guidedContext.targetLineNumber}: line is empty.` };
  }

  // Disallow inserting extra statements or print calls inside the target line
  if (/\bprintf\b|\bSystem\.out\b|\breturn\b/.test(editedLine) && !/\bprintf\b|\bSystem\.out\b/.test(origLine)) {
    return {
      ok: false,
      stdout: '',
      error: `Validation Error: Line ${guidedContext.targetLineNumber} must repair the existing logic rather than injecting output statements.`,
    };
  }

  try {
    if (spec.kind === 'arith_gate') {
      const lhsVar = spec.lhs!;
      const rhsVar = spec.rhs!;
      const resVar = spec.result_var!;
      const m = editedLine.match(new RegExp(`^(?:int\\s+)?${resVar}\\s*=\\s*(.+);$`));
      if (!m) {
        return {
          ok: false,
          stdout: '',
          error: `Syntax Error on Line ${guidedContext.targetLineNumber}: expected assignment to '${resVar}' ending with ';'.`,
        };
      }
      const expr = m[1].trim().replace(/^\((.+)\)$/, '$1').trim();
      const exprMatch = expr.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*([+\-*/%])\s*([A-Za-z_][A-Za-z0-9_]*)$/);
      if (!exprMatch) {
        return {
          ok: false,
          stdout: '',
          error: `Guided Validation Error on Line ${guidedContext.targetLineNumber}: expected '${lhsVar} <op> ${rhsVar}'.`,
        };
      }
      const [, v1, op, v2] = exprMatch;
      if (!((v1 === lhsVar && v2 === rhsVar) || (v1 === rhsVar && v2 === lhsVar))) {
        return {
          ok: false,
          stdout: '',
          error: `Validation Error on Line ${guidedContext.targetLineNumber}: must operate on '${lhsVar}' and '${rhsVar}'.`,
        };
      }
      const n1 = Number(vals[v1]);
      const n2 = Number(vals[v2]);
      const computed = evalNumOp(n1, op, n2);
      const passedGate = evalCmpOp(computed, spec.threshold_op ?? '>', Number(spec.threshold ?? 0));
      const out = passedGate ? `${spec.prefix}${computed * (spec.mult ?? 1)}` : spec.fail_output ?? 'LOCKED';
      return { ok: true, stdout: out };
    }

    if (spec.kind === 'cmp_if' || spec.kind === 'cmp_diff_if') {
      const lhsVar = spec.lhs!;
      const rhsVar = spec.rhs!;
      const origTail = origLine.replace(/^if\s*\([^)]*\)\s*/, '').trim();
      const m = editedLine.match(/^if\s*\(\s*([^)]+?)\s*\)\s*(.*)$/);
      if (!m || m[2].trim() !== origTail) {
        return {
          ok: false,
          stdout: '',
          error: `Syntax Error on Line ${guidedContext.targetLineNumber}: keep the if (...) statement structure intact.`,
        };
      }
      const cond = m[1].trim().match(/^([A-Za-z_][A-Za-z0-9_]*)\s*(<=|>=|==|!=|<|>)\s*([A-Za-z_][A-Za-z0-9_]*)$/);
      if (!cond) {
        return {
          ok: false,
          stdout: '',
          error: `Syntax Error on Line ${guidedContext.targetLineNumber}: expected '${lhsVar} <op> ${rhsVar}'.`,
        };
      }
      const [, v1, rawOp, v2] = cond;
      let effOp = rawOp;
      if (v1 === rhsVar && v2 === lhsVar) {
        effOp = flipCmpOp(rawOp);
      } else if (!(v1 === lhsVar && v2 === rhsVar)) {
        return {
          ok: false,
          stdout: '',
          error: `Validation Error on Line ${guidedContext.targetLineNumber}: compare '${lhsVar}' and '${rhsVar}'.`,
        };
      }
      const passedCond = evalCmpOp(Number(vals[lhsVar]), effOp, Number(vals[rhsVar]));
      if (!passedCond) return { ok: true, stdout: spec.fail_output ?? 'LOCKED' };
      if (spec.kind === 'cmp_diff_if') {
        const val = Number(vals[spec.diff_a!]) - Number(vals[spec.diff_b!]);
        return { ok: true, stdout: `${spec.prefix}${val}` };
      }
      const val = Number(vals[spec.offset_var!]) + Number(spec.offset_add ?? 0);
      return { ok: true, stdout: `${spec.prefix}${val}` };
    }

    if (spec.kind === 'even_odd_sum') {
      const arrVar = spec.arr_var!;
      const origTail = origLine.replace(/^if\s*\([^)]*\)\s*/, '').trim();
      const m = editedLine.match(/^if\s*\(\s*([^)]+?)\s*\)\s*(.*)$/);
      if (!m || m[2].trim() !== origTail) {
        return {
          ok: false,
          stdout: '',
          error: `Syntax Error on Line ${guidedContext.targetLineNumber}: keep the if (...) statement intact.`,
        };
      }
      const cond = m[1]
        .trim()
        .match(new RegExp(`^${arrVar}\\[i\\]\\s*([/%])\\s*(\\d+)\\s*(==|!=)\\s*(\\d+)$`));
      if (!cond) {
        return {
          ok: false,
          stdout: '',
          error: `Syntax Error on Line ${guidedContext.targetLineNumber}: expected '${arrVar}[i] <op> 2 == <rem>'.`,
        };
      }
      const [, arithOp, divStr, cmpOp, remStr] = cond;
      const div = Number(divStr);
      const rem = Number(remStr);
      const arr = Array.isArray(vals[arrVar]) ? (vals[arrVar] as number[]) : [];
      let sum = 0;
      for (const item of arr) {
        const leftVal = evalNumOp(Number(item), arithOp, div);
        if (evalCmpOp(leftVal, cmpOp, rem)) sum += Number(item);
      }
      return { ok: true, stdout: `${spec.prefix}${sum}` };
    }

    if (spec.kind === 'loop_sum') {
      const limitVar = spec.limit_var!;
      const m = editedLine.match(new RegExp(`^while\\s*\\(\\s*i\\s*(<=|>=|==|!=|<|>)\\s*${limitVar}\\s*\\)\\s*\\{?$`));
      if (!m) {
        return {
          ok: false,
          stdout: '',
          error: `Syntax Error on Line ${guidedContext.targetLineNumber}: expected 'while (i <op> ${limitVar}) {'.`,
        };
      }
      const cmpOp = m[1];
      const limit = Number(vals[limitVar]);
      let sum = 0;
      let i = 1;
      let guard = 0;
      while (evalCmpOp(i, cmpOp, limit)) {
        sum += i;
        i++;
        guard++;
        if (guard > 200) {
          return { ok: false, stdout: '', error: 'Timeout Error: loop exceeded safety limit (infinite loop).' };
        }
      }
      return { ok: true, stdout: `${spec.prefix}${sum}` };
    }

    if (spec.kind === 'var_assign') {
      const baseVar = spec.base_var!;
      const deltaVar = spec.delta_var!;
      const compoundMatch = editedLine.match(new RegExp(`^${baseVar}\\s*(=|\\+=|-=|\\*=)\\s*${deltaVar};$`));
      const fullAssignMatch = editedLine.match(
        new RegExp(`^${baseVar}\\s*=\\s*(${baseVar}\\s*[+\\-*]\\s*${deltaVar}|${deltaVar}\\s*[+\\-*]\\s*${baseVar});$`),
      );
      const baseVal = Number(vals[baseVar]);
      const deltaVal = Number(vals[deltaVar]);
      let result = baseVal;
      if (compoundMatch) {
        const op = compoundMatch[1];
        if (op === '=') result = deltaVal;
        else if (op === '+=') result = baseVal + deltaVal;
        else if (op === '-=') result = baseVal - deltaVal;
        else if (op === '*=') result = baseVal * deltaVal;
      } else if (fullAssignMatch) {
        const expr = fullAssignMatch[1].replace(/\s+/g, '');
        if (expr === `${baseVar}+${deltaVar}` || expr === `${deltaVar}+${baseVar}`) result = baseVal + deltaVal;
        else if (expr === `${baseVar}-${deltaVar}`) result = baseVal - deltaVal;
        else if (expr === `${deltaVar}-${baseVar}`) result = deltaVal - baseVal;
        else result = baseVal * deltaVal;
      } else {
        return {
          ok: false,
          stdout: '',
          error: `Syntax Error on Line ${guidedContext.targetLineNumber}: update '${baseVar}' with '${deltaVar}' ending with ';'.`,
        };
      }
      return { ok: true, stdout: `${spec.prefix}${result}` };
    }

    return { ok: false, stdout: '', error: 'Unsupported guided validation specification.' };
  } catch (err) {
    return { ok: false, stdout: '', error: err instanceof Error ? err.message : 'Guided evaluation error' };
  }
}

export async function runInConfiguredSandbox(params: {
  language: SandboxLanguage;
  code: string;
  pistonUrl?: string;
  judge0Url?: string;
  judge0ApiKey?: string;
  guidedContext?: GuidedContext;
}): Promise<SandboxExecutionResult> {
  const { language, code, pistonUrl, judge0Url, judge0ApiKey, guidedContext } = params;

  if (judge0Url) {
    try {
      const languageId = language === 'c' ? 50 : 62;
      const endpoint = `${judge0Url.replace(/\/$/, '')}/submissions?base64_encoded=false&wait=true`;
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (judge0ApiKey) headers['X-Auth-Token'] = judge0ApiKey;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          source_code: code,
          language_id: languageId,
          cpu_time_limit: 3,
          wall_time_limit: 5,
          memory_limit: 128000,
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (!res.ok) {
        return {
          configured: true,
          mode: 'sandbox',
          status: 'service_error',
          stdout: '',
          stderr: '',
          message: `Execution backend returned HTTP ${res.status}.`,
        };
      }

      const data = (await res.json()) as {
        status?: { id?: number; description?: string };
        compile_output?: string | null;
        stderr?: string | null;
        stdout?: string | null;
      };
      const statusId = Number(data?.status?.id ?? 0);
      const compileOut = truncateOutput(String(data?.compile_output ?? ''));
      const stderr = truncateOutput(String(data?.stderr ?? ''));
      const stdout = truncateOutput(String(data?.stdout ?? '')).trim();

      if (statusId === 6 || compileOut) {
        return {
          configured: true,
          mode: 'sandbox',
          status: 'compile_error',
          stdout,
          stderr,
          compiler_output: compileOut,
          message: compileOut || 'Compilation failed.',
        };
      }
      if (statusId === 5) {
        return {
          configured: true,
          mode: 'sandbox',
          status: 'timeout',
          stdout,
          stderr,
          message: 'Time Limit Exceeded (3s). Check for infinite loops.',
        };
      }
      if (statusId >= 7 || stderr) {
        return {
          configured: true,
          mode: 'sandbox',
          status: 'runtime_error',
          stdout,
          stderr,
          message: stderr || String(data?.status?.description ?? 'Runtime error'),
        };
      }
      return { configured: true, mode: 'sandbox', status: 'ok', stdout, stderr: '' };
    } catch (err) {
      return {
        configured: true,
        mode: 'sandbox',
        status: 'service_error',
        stdout: '',
        stderr: '',
        message: err instanceof Error ? err.message : 'Execution service unreachable.',
      };
    }
  }

  if (pistonUrl) {
    try {
      const endpoint = pistonUrl.replace(/\/$/, '');
      const payload =
        language === 'c'
          ? {
              language: 'c',
              version: '*',
              files: [{ name: 'main.c', content: code }],
              compile_timeout: 5000,
              run_timeout: 3000,
            }
          : {
              language: 'java',
              version: '*',
              files: [{ name: 'Main.java', content: code }],
              compile_timeout: 8000,
              run_timeout: 4000,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10000),
      });

      if (!res.ok) {
        return {
          configured: true,
          mode: 'sandbox',
          status: 'service_error',
          stdout: '',
          stderr: '',
          message: `Execution sandbox returned HTTP ${res.status}.`,
        };
      }

      const data = (await res.json()) as {
        compile?: { code?: number; stderr?: string; output?: string };
        run?: { stdout?: string; stderr?: string; signal?: string; code?: number };
      };
      const compile = data?.compile;
      if (compile && Number(compile.code ?? 0) !== 0) {
        const compErr = truncateOutput(String(compile.stderr || compile.output || 'Compilation error'));
        return {
          configured: true,
          mode: 'sandbox',
          status: 'compile_error',
          stdout: '',
          stderr: compErr,
          compiler_output: compErr,
          message: compErr,
        };
      }

      const run = data?.run ?? {};
      const stdout = truncateOutput(String(run.stdout ?? '')).trim();
      const stderr = truncateOutput(String(run.stderr ?? ''));
      if (run.signal === 'SIGKILL' || run.code === 124) {
        return {
          configured: true,
          mode: 'sandbox',
          status: 'timeout',
          stdout,
          stderr,
          message: 'Execution timed out (possible infinite loop).',
        };
      }
      if (Number(run.code ?? 0) !== 0 || stderr) {
        return {
          configured: true,
          mode: 'sandbox',
          status: 'runtime_error',
          stdout,
          stderr,
          message: stderr || `Program exited with code ${run.code}`,
        };
      }
      return { configured: true, mode: 'sandbox', status: 'ok', stdout, stderr: '' };
    } catch (err) {
      return {
        configured: true,
        mode: 'sandbox',
        status: 'service_error',
        stdout: '',
        stderr: '',
        message: err instanceof Error ? err.message : 'Execution service unreachable.',
      };
    }
  }

  // Fallback: Restricted Guided Validation Mode (does not simulate arbitrary full compiler)
  if (guidedContext && guidedContext.guidedSpec?.kind) {
    const evalRes = evaluateGuidedCOrJava({ submittedCode: code, guidedContext });
    if (!evalRes.ok) {
      return {
        configured: true,
        mode: 'guided_validation',
        status: 'compile_error',
        stdout: '',
        stderr: evalRes.error ?? 'Guided validation failed.',
        compiler_output: evalRes.error,
        message: evalRes.error,
      };
    }
    return {
      configured: true,
      mode: 'guided_validation',
      status: 'ok',
      stdout: evalRes.stdout,
      stderr: '',
      message: 'Guided Validation Mode: restricted parser evaluated your single-line edit cleanly.',
    };
  }

  return {
    configured: false,
    status: 'unconfigured',
    stdout: '',
    stderr: '',
    message:
      'C/Java isolated execution service is not configured and no guided validation spec was attached to this question.',
  };
}

export async function validateCOrJavaSubmission(params: {
  language: SandboxLanguage;
  submittedCode: string;
  submittedWord: string;
  expectedOutput: string;
  hiddenTestCases: Array<{ inputs: Record<string, unknown>; expected_output: string }>;
  pistonUrl?: string;
  judge0Url?: string;
  judge0ApiKey?: string;
  guidedContext?: GuidedContext;
}): Promise<SandboxValidationResult> {
  if (!hasRequiredControlFlow(params.submittedCode)) {
    return {
      status: 'failed',
      stdout: '',
      error: 'Solution must preserve program logic rather than hardcoding the treasure word.',
      reasonCode: 'HARDCODED_OUTPUT',
      testResults: [],
    };
  }

  const cases =
    params.hiddenTestCases.length > 0
      ? params.hiddenTestCases
      : [{ inputs: {}, expected_output: params.expectedOutput }];

  // If external sandbox IS configured, execute via Judge0 / Piston
  if (params.judge0Url || params.pistonUrl) {
    const primary = await runInConfiguredSandbox({
      language: params.language,
      code: params.submittedCode,
      pistonUrl: params.pistonUrl,
      judge0Url: params.judge0Url,
      judge0ApiKey: params.judge0ApiKey,
    });

    if (primary.status === 'service_error' || primary.status === 'unconfigured') {
      // If external sandbox experiences an outage, fall back safely to Guided Validator if available,
      // otherwise return service_unavailable without eliminating the participant!
      if (!params.guidedContext?.guidedSpec?.kind) {
        return {
          status: 'service_unavailable',
          stdout: primary.stdout,
          error: primary.message ?? 'Code execution service unavailable.',
          reasonCode: 'SANDBOX_OUTAGE',
          testResults: [],
        };
      }
    } else if (primary.status !== 'ok') {
      return {
        status: 'failed',
        mode: 'sandbox',
        stdout: primary.stdout,
        error: primary.message ?? primary.stderr,
        reasonCode: primary.status.toUpperCase(),
        testResults: [],
      };
    } else {
      const testResults: SandboxValidationResult['testResults'] = [];
      for (let i = 0; i < cases.length; i++) {
        const tc = cases[i];
        const overriddenCode = injectCOrJavaInputs(params.submittedCode, params.language, tc.inputs);
        const res = await runInConfiguredSandbox({
          language: params.language,
          code: overriddenCode,
          pistonUrl: params.pistonUrl,
          judge0Url: params.judge0Url,
          judge0ApiKey: params.judge0ApiKey,
        });

        if (res.status === 'service_error' || res.status === 'unconfigured') {
          return {
            status: 'service_unavailable',
            mode: 'sandbox',
            stdout: primary.stdout,
            error: res.message ?? 'Execution interrupted during hidden test verification.',
            reasonCode: 'SANDBOX_OUTAGE',
            testResults,
          };
        }

        const passed =
          res.status === 'ok' &&
          res.stdout.trim().toUpperCase() === tc.expected_output.trim().toUpperCase();
        testResults.push({
          caseIndex: i + 1,
          passed,
          actual: res.stdout.trim(),
          expected: tc.expected_output,
          error: res.message,
        });
      }

      const allTestsPassed = testResults.every((t) => t.passed);
      const wordMatches = params.submittedWord.trim().toUpperCase() === params.expectedOutput.trim().toUpperCase();

      if (!allTestsPassed) {
        return {
          status: 'failed',
          mode: 'sandbox',
          stdout: primary.stdout,
          error: 'One or more hidden test cases failed.',
          reasonCode: 'FAILED_HIDDEN_TESTS',
          testResults,
        };
      }
      if (!wordMatches) {
        return {
          status: 'failed',
          mode: 'sandbox',
          stdout: primary.stdout,
          error: 'Submitted treasure word does not match the expected output.',
          reasonCode: 'WRONG_TREASURE_WORD',
          testResults,
        };
      }
      return { status: 'passed', mode: 'sandbox', stdout: primary.stdout, testResults };
    }
  }

  // Fallback Guided Validation Mode when no external compiler URL is set
  if (!params.guidedContext?.guidedSpec?.kind) {
    return {
      status: 'service_unavailable',
      stdout: '',
      error: 'C/Java compiler service is not configured and guided validation spec is unavailable.',
      reasonCode: 'SANDBOX_UNCONFIGURED',
      testResults: [],
    };
  }

  const primaryGuided = evaluateGuidedCOrJava({
    submittedCode: params.submittedCode,
    guidedContext: params.guidedContext,
  });
  if (!primaryGuided.ok) {
    return {
      status: 'failed',
      mode: 'guided_validation',
      stdout: '',
      error: primaryGuided.error ?? 'Guided syntax validation failed.',
      reasonCode: 'GUIDED_VALIDATION_ERROR',
      testResults: [],
    };
  }

  const testResults = cases.map((tc, index) => {
    const res = evaluateGuidedCOrJava({
      submittedCode: params.submittedCode,
      guidedContext: params.guidedContext!,
      inputs: tc.inputs,
    });
    const passed = res.ok && res.stdout.trim().toUpperCase() === tc.expected_output.trim().toUpperCase();
    return {
      caseIndex: index + 1,
      passed,
      actual: res.stdout.trim(),
      expected: tc.expected_output,
      error: res.error,
    };
  });

  const allTestsPassed = testResults.every((t) => t.passed);
  const wordMatches = params.submittedWord.trim().toUpperCase() === params.expectedOutput.trim().toUpperCase();

  if (!allTestsPassed) {
    return {
      status: 'failed',
      mode: 'guided_validation',
      stdout: primaryGuided.stdout,
      error: 'Hidden test cases failed under Guided Validation Mode. Ensure you fixed the faulty line.',
      reasonCode: 'FAILED_HIDDEN_TESTS',
      testResults,
    };
  }

  if (!wordMatches) {
    return {
      status: 'failed',
      mode: 'guided_validation',
      stdout: primaryGuided.stdout,
      error: 'Code logic passed, but the submitted Secret Treasure Word does not match.',
      reasonCode: 'WRONG_TREASURE_WORD',
      testResults,
    };
  }

  return {
    status: 'passed',
    mode: 'guided_validation',
    stdout: primaryGuided.stdout,
    testResults,
  };
}
