export type SandboxLanguage = 'c' | 'java';

export interface SandboxExecutionResult {
  configured: boolean;
  status: 'ok' | 'compile_error' | 'runtime_error' | 'timeout' | 'unconfigured' | 'service_error';
  stdout: string;
  stderr: string;
  compiler_output?: string;
  message?: string;
}

export interface SandboxValidationResult {
  status: 'passed' | 'failed' | 'service_unavailable';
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
        } else {
          if (typeof val === 'string' && new RegExp(`^String\\s+${key}\\s*=`).test(trimmed)) {
            return `${indent}String ${key} = ${JSON.stringify(val)};`;
          }
          if (Array.isArray(val) && new RegExp(`^int\\s*\\[\\s*\\]\\s+${key}\\s*=`).test(trimmed)) {
            return `${indent}int[] ${key} = {${val.map((v) => Number(v)).join(', ')}};`;
          }
        }
      }
      return line;
    })
    .join('\n');
}

export function hasRequiredControlFlow(code: string): boolean {
  return /\bfor\b|\bwhile\b|\bif\b/.test(code);
}

export async function runInConfiguredSandbox(params: {
  language: SandboxLanguage;
  code: string;
  pistonUrl?: string;
  judge0Url?: string;
  judge0ApiKey?: string;
}): Promise<SandboxExecutionResult> {
  const { language, code, pistonUrl, judge0Url, judge0ApiKey } = params;

  if (judge0Url) {
    try {
      // Judge0 language IDs: C (GCC 9.2.0) = 50, Java (OpenJDK 13) = 62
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
          status: 'timeout',
          stdout,
          stderr,
          message: 'Time Limit Exceeded (3s). Check for infinite loops.',
        };
      }
      if (statusId >= 7 || stderr) {
        return {
          configured: true,
          status: 'runtime_error',
          stdout,
          stderr,
          message: stderr || String(data?.status?.description ?? 'Runtime error'),
        };
      }
      return { configured: true, status: 'ok', stdout, stderr: '' };
    } catch (err) {
      return {
        configured: true,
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
          status: 'timeout',
          stdout,
          stderr,
          message: 'Execution timed out (possible infinite loop).',
        };
      }
      if (Number(run.code ?? 0) !== 0 || stderr) {
        return {
          configured: true,
          status: 'runtime_error',
          stdout,
          stderr,
          message: stderr || `Program exited with code ${run.code}`,
        };
      }
      return { configured: true, status: 'ok', stdout, stderr: '' };
    } catch (err) {
      return {
        configured: true,
        status: 'service_error',
        stdout: '',
        stderr: '',
        message: err instanceof Error ? err.message : 'Execution service unreachable.',
      };
    }
  }

  return {
    configured: false,
    status: 'unconfigured',
    stdout: '',
    stderr: '',
    message:
      'C/Java isolated execution service is not configured. Set PISTON_URL or JUDGE0_URL in backend environment variables to run and grade C/Java code.',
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

  const primary = await runInConfiguredSandbox({
    language: params.language,
    code: params.submittedCode,
    pistonUrl: params.pistonUrl,
    judge0Url: params.judge0Url,
    judge0ApiKey: params.judge0ApiKey,
  });

  if (primary.status === 'unconfigured' || primary.status === 'service_error') {
    return {
      status: 'service_unavailable',
      stdout: primary.stdout,
      error: primary.message ?? 'Code execution service unavailable.',
      reasonCode: primary.status === 'unconfigured' ? 'SANDBOX_UNCONFIGURED' : 'SANDBOX_OUTAGE',
      testResults: [],
    };
  }

  if (primary.status === 'compile_error' || primary.status === 'runtime_error' || primary.status === 'timeout') {
    return {
      status: 'failed',
      stdout: primary.stdout,
      error: primary.message ?? primary.stderr,
      reasonCode: primary.status.toUpperCase(),
      testResults: [],
    };
  }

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

    if (res.status === 'unconfigured' || res.status === 'service_error') {
      return {
        status: 'service_unavailable',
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
      stdout: primary.stdout,
      error: 'One or more hidden test cases failed.',
      reasonCode: 'FAILED_HIDDEN_TESTS',
      testResults,
    };
  }

  if (!wordMatches) {
    return {
      status: 'failed',
      stdout: primary.stdout,
      error: 'Submitted treasure word does not match the expected output.',
      reasonCode: 'WRONG_TREASURE_WORD',
      testResults,
    };
  }

  return {
    status: 'passed',
    stdout: primary.stdout,
    testResults,
  };
}
