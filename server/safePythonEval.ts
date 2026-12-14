// Pure TypeScript restricted Python-subset interpreter & hidden test runner.
// Zero eval(), zero new Function(), zero OS/filesystem access.
// Used identically by Node local dev API and Deno Edge Functions.

export interface HiddenTestCase {
  inputs: Record<string, unknown>;
  expected_output: string;
}

export interface ValidationResult {
  passed: boolean;
  stdout: string;
  error?: string;
  testResults: Array<{
    caseIndex: number;
    passed: boolean;
    actual: string;
    expected: string;
    error?: string;
  }>;
}

type PyVal = number | string | boolean | null | PyVal[];

const FORBIDDEN_PATTERNS = [
  /\bimport\b/,
  /\bfrom\b/,
  /\bexec\b/,
  /\beval\b/,
  /\bopen\b/,
  /\bcompile\b/,
  /\bglobals\b/,
  /\blocals\b/,
  /__/,
  /\blambda\b/,
  /\bclass\b/,
];

class BreakSignal {}
class ContinueSignal {}

interface Token {
  type: 'num' | 'str' | 'id' | 'op' | 'punct' | 'eof';
  value: string;
}

function tokenizeExpr(src: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === ' ' || ch === '\t') {
      i++;
      continue;
    }
    if (ch === '#') break;
    if (ch === '"' || ch === "'") {
      const quote = ch;
      i++;
      let s = '';
      while (i < src.length && src[i] !== quote) {
        if (src[i] === '\\' && i + 1 < src.length) {
          const next = src[i + 1];
          if (next === 'n') s += '\n';
          else if (next === 't') s += '\t';
          else s += next;
          i += 2;
        } else {
          s += src[i++];
        }
      }
      if (i >= src.length) throw new Error('SyntaxError: unterminated string literal');
      i++;
      tokens.push({ type: 'str', value: s });
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let num = '';
      while (i < src.length && /[0-9.]/.test(src[i])) num += src[i++];
      tokens.push({ type: 'num', value: num });
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let id = '';
      while (i < src.length && /[A-Za-z0-9_]/.test(src[i])) id += src[i++];
      tokens.push({ type: 'id', value: id });
      continue;
    }
    const two = src.slice(i, i + 2);
    if (['//', '**', '==', '!=', '<=', '>=', '<<', '>>'].includes(two)) {
      tokens.push({ type: 'op', value: two });
      i += 2;
      continue;
    }
    if ('+-*/%<>&|^~'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    if ('()[],.:'.includes(ch)) {
      tokens.push({ type: 'punct', value: ch });
      i++;
      continue;
    }
    throw new Error(`SyntaxError: unexpected character '${ch}'`);
  }
  tokens.push({ type: 'eof', value: '' });
  return tokens;
}

function isTruthy(v: PyVal): boolean {
  if (v === null || v === false || v === 0 || v === '') return false;
  if (Array.isArray(v)) return v.length > 0;
  return true;
}

function pyEqual(a: PyVal, b: PyVal): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, idx) => pyEqual(item, b[idx]));
  }
  if (typeof a === 'boolean' && typeof b === 'number') return (a ? 1 : 0) === b;
  if (typeof a === 'number' && typeof b === 'boolean') return a === (b ? 1 : 0);
  return a === b;
}

function pyToString(v: PyVal): string {
  if (v === null) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (Array.isArray(v)) return `[${v.map((x) => (typeof x === 'string' ? `'${x}'` : pyToString(x))).join(', ')}]`;
  return String(v);
}

class ExprParser {
  private pos = 0;
  constructor(
    private tokens: Token[],
    private env: Record<string, PyVal>,
    private stdout: string[],
  ) {}

  private peek(): Token {
    return this.tokens[this.pos];
  }
  private consume(): Token {
    return this.tokens[this.pos++];
  }
  private match(type: Token['type'], value?: string): boolean {
    const t = this.peek();
    if (t.type === type && (value === undefined || t.value === value)) {
      this.pos++;
      return true;
    }
    return false;
  }

  parse(): PyVal {
    const val = this.parseOr();
    if (this.peek().type !== 'eof') {
      throw new Error(`SyntaxError: unexpected token '${this.peek().value}'`);
    }
    return val;
  }

  private parseOr(): PyVal {
    let left = this.parseAnd();
    while (this.peek().type === 'id' && this.peek().value === 'or') {
      this.consume();
      const right = this.parseAnd();
      left = isTruthy(left) ? left : right;
    }
    return left;
  }

  private parseAnd(): PyVal {
    let left = this.parseNot();
    while (this.peek().type === 'id' && this.peek().value === 'and') {
      this.consume();
      const right = this.parseNot();
      left = isTruthy(left) ? right : left;
    }
    return left;
  }

  private parseNot(): PyVal {
    if (this.peek().type === 'id' && this.peek().value === 'not') {
      this.consume();
      return !isTruthy(this.parseNot());
    }
    return this.parseCmp();
  }

  private parseCmp(): PyVal {
    const left = this.parseBitOr();
    const cmpOps = ['==', '!=', '<', '<=', '>', '>='];
    let hasCmp = false;
    let chainResult = true;
    let currentLeft = left;

    while (
      (this.peek().type === 'op' && cmpOps.includes(this.peek().value)) ||
      (this.peek().type === 'id' && (this.peek().value === 'in' || this.peek().value === 'not'))
    ) {
      hasCmp = true;
      if (this.peek().type === 'id' && this.peek().value === 'not') {
        this.consume();
        if (!this.match('id', 'in')) throw new Error("SyntaxError: expected 'in' after 'not'");
        const right = this.parseBitOr();
        chainResult = chainResult && !this.checkIn(currentLeft, right);
        currentLeft = right;
        continue;
      }
      if (this.peek().type === 'id' && this.peek().value === 'in') {
        this.consume();
        const right = this.parseBitOr();
        chainResult = chainResult && this.checkIn(currentLeft, right);
        currentLeft = right;
        continue;
      }
      const op = this.consume().value;
      const right = this.parseBitOr();
      let stepOk = false;
      if (op === '==') stepOk = pyEqual(currentLeft, right);
      else if (op === '!=') stepOk = !pyEqual(currentLeft, right);
      else if (typeof currentLeft === 'string' && typeof right === 'string') {
        if (op === '<') stepOk = currentLeft < right;
        else if (op === '<=') stepOk = currentLeft <= right;
        else if (op === '>') stepOk = currentLeft > right;
        else if (op === '>=') stepOk = currentLeft >= right;
      } else {
        if (op === '<') stepOk = Number(currentLeft) < Number(right);
        else if (op === '<=') stepOk = Number(currentLeft) <= Number(right);
        else if (op === '>') stepOk = Number(currentLeft) > Number(right);
        else if (op === '>=') stepOk = Number(currentLeft) >= Number(right);
      }
      chainResult = chainResult && stepOk;
      currentLeft = right;
    }
    return hasCmp ? chainResult : left;
  }

  private checkIn(item: PyVal, container: PyVal): boolean {
    if (typeof container === 'string' && typeof item === 'string') return container.includes(item);
    if (Array.isArray(container)) return container.some((x) => pyEqual(x, item));
    throw new Error('TypeError: argument is not iterable');
  }

  private parseBitOr(): PyVal {
    let left = this.parseBitXor();
    while (this.peek().type === 'op' && this.peek().value === '|') {
      this.consume();
      const right = this.parseBitXor();
      left = Math.trunc(Number(left)) | Math.trunc(Number(right));
    }
    return left;
  }

  private parseBitXor(): PyVal {
    let left = this.parseBitAnd();
    while (this.peek().type === 'op' && this.peek().value === '^') {
      this.consume();
      const right = this.parseBitAnd();
      left = Math.trunc(Number(left)) ^ Math.trunc(Number(right));
    }
    return left;
  }

  private parseBitAnd(): PyVal {
    let left = this.parseShift();
    while (this.peek().type === 'op' && this.peek().value === '&') {
      this.consume();
      const right = this.parseShift();
      left = Math.trunc(Number(left)) & Math.trunc(Number(right));
    }
    return left;
  }

  private parseShift(): PyVal {
    let left = this.parseAdd();
    while (this.peek().type === 'op' && (this.peek().value === '<<' || this.peek().value === '>>')) {
      const op = this.consume().value;
      const right = this.parseAdd();
      left =
        op === '<<'
          ? Math.trunc(Number(left)) << Math.trunc(Number(right))
          : Math.trunc(Number(left)) >> Math.trunc(Number(right));
    }
    return left;
  }

  private parseAdd(): PyVal {
    let left = this.parseMul();
    while (this.peek().type === 'op' && (this.peek().value === '+' || this.peek().value === '-')) {
      const op = this.consume().value;
      const right = this.parseMul();
      if (op === '+') {
        if (typeof left === 'string' && typeof right === 'string') left = left + right;
        else if (Array.isArray(left) && Array.isArray(right)) left = [...left, ...right];
        else if (typeof left === 'number' && typeof right === 'number') left = left + right;
        else throw new Error('TypeError: unsupported operand types for +');
      } else {
        left = Number(left) - Number(right);
      }
    }
    return left;
  }

  private parseMul(): PyVal {
    let left = this.parseUnary();
    while (this.peek().type === 'op' && ['*', '/', '//', '%'].includes(this.peek().value)) {
      const op = this.consume().value;
      const right = this.parseUnary();
      if (op === '*') {
        if (typeof left === 'string' && typeof right === 'number') left = left.repeat(Math.max(0, right));
        else left = Number(left) * Number(right);
      } else if (op === '/') {
        if (Number(right) === 0) throw new Error('ZeroDivisionError: division by zero');
        left = Number(left) / Number(right);
      } else if (op === '//') {
        if (Number(right) === 0) throw new Error('ZeroDivisionError: integer division or modulo by zero');
        left = Math.floor(Number(left) / Number(right));
      } else if (op === '%') {
        if (Number(right) === 0) throw new Error('ZeroDivisionError: integer division or modulo by zero');
        const a = Number(left);
        const b = Number(right);
        left = ((a % b) + b) % b;
      }
    }
    return left;
  }

  private parseUnary(): PyVal {
    if (this.peek().type === 'op' && this.peek().value === '-') {
      this.consume();
      return -Number(this.parseUnary());
    }
    if (this.peek().type === 'op' && this.peek().value === '+') {
      this.consume();
      return +Number(this.parseUnary());
    }
    return this.parsePostfix();
  }

  private parsePostfix(): PyVal {
    let val = this.parsePrimary();
    while (true) {
      if (this.match('punct', '[')) {
        // Index or slice [start:stop:step]
        let start: PyVal | undefined = undefined;
        let stop: PyVal | undefined = undefined;
        let step: PyVal | undefined = undefined;
        let isSlice = false;

        if (!this.match('punct', ':')) {
          start = this.parseOr();
          if (this.match('punct', ':')) isSlice = true;
        } else {
          isSlice = true;
        }

        if (isSlice) {
          if (!(this.peek().type === 'punct' && (this.peek().value === ':' || this.peek().value === ']'))) {
            stop = this.parseOr();
          }
          if (this.match('punct', ':')) {
            if (!(this.peek().type === 'punct' && this.peek().value === ']')) {
              step = this.parseOr();
            }
          }
          if (!this.match('punct', ']')) throw new Error("SyntaxError: expected ']'");
          val = this.applySlice(val, start, stop, step);
        } else {
          if (!this.match('punct', ']')) throw new Error("SyntaxError: expected ']'");
          val = this.applyIndex(val, Number(start));
        }
        continue;
      }
      if (this.match('punct', '.')) {
        const methodTok = this.consume();
        if (methodTok.type !== 'id') throw new Error('SyntaxError: expected method name');
        if (!this.match('punct', '(')) throw new Error('SyntaxError: only method calls are supported');
        const args = this.parseArgs();
        val = this.callMethod(val, methodTok.value, args);
        continue;
      }
      break;
    }
    return val;
  }

  private applyIndex(target: PyVal, idx: number): PyVal {
    if (typeof target !== 'string' && !Array.isArray(target)) {
      throw new Error('TypeError: object is not subscriptable');
    }
    const len = target.length;
    const norm = idx < 0 ? len + idx : idx;
    if (norm < 0 || norm >= len) throw new Error('IndexError: index out of range');
    return target[norm];
  }

  private applySlice(target: PyVal, startVal?: PyVal, stopVal?: PyVal, stepVal?: PyVal): PyVal {
    if (typeof target !== 'string' && !Array.isArray(target)) {
      throw new Error('TypeError: object is not sliceable');
    }
    const len = target.length;
    const step = stepVal === undefined || stepVal === null ? 1 : Number(stepVal);
    if (step === 0) throw new Error('ValueError: slice step cannot be zero');

    const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
    let start: number;
    let stop: number;
    if (step > 0) {
      start = startVal === undefined || startVal === null ? 0 : Number(startVal) < 0 ? len + Number(startVal) : Number(startVal);
      stop = stopVal === undefined || stopVal === null ? len : Number(stopVal) < 0 ? len + Number(stopVal) : Number(stopVal);
      start = clamp(start, 0, len);
      stop = clamp(stop, 0, len);
      const out: PyVal[] = [];
      for (let i = start; i < stop; i += step) out.push(target[i]);
      return typeof target === 'string' ? out.join('') : out;
    } else {
      start = startVal === undefined || startVal === null ? len - 1 : Number(startVal) < 0 ? len + Number(startVal) : Number(startVal);
      stop = stopVal === undefined || stopVal === null ? -1 : Number(stopVal) < 0 ? len + Number(stopVal) : Number(stopVal);
      start = clamp(start, -1, len - 1);
      stop = clamp(stop, -1, len - 1);
      const out: PyVal[] = [];
      for (let i = start; i > stop; i += step) out.push(target[i]);
      return typeof target === 'string' ? out.join('') : out;
    }
  }

  private callMethod(target: PyVal, method: string, args: PyVal[]): PyVal {
    if (typeof target === 'string') {
      if (method === 'lower' && args.length === 0) return target.toLowerCase();
      if (method === 'upper' && args.length === 0) return target.toUpperCase();
      if (method === 'strip' && args.length === 0) return target.trim();
    }
    if (Array.isArray(target) && method === 'append' && args.length === 1) {
      target.push(args[0]);
      return null;
    }
    throw new Error(`AttributeError: unsupported method '${method}'`);
  }

  private parseArgs(): PyVal[] {
    const args: PyVal[] = [];
    if (!this.match('punct', ')')) {
      do {
        args.push(this.parseOr());
      } while (this.match('punct', ','));
      if (!this.match('punct', ')')) throw new Error("SyntaxError: expected ')'");
    }
    return args;
  }

  private parsePrimary(): PyVal {
    const t = this.peek();
    if (t.type === 'num') {
      this.consume();
      return Number(t.value);
    }
    if (t.type === 'str') {
      this.consume();
      return t.value;
    }
    if (t.type === 'punct' && t.value === '(') {
      this.consume();
      const val = this.parseOr();
      if (!this.match('punct', ')')) throw new Error("SyntaxError: expected ')'");
      return val;
    }
    if (t.type === 'punct' && t.value === '[') {
      this.consume();
      const arr: PyVal[] = [];
      if (!this.match('punct', ']')) {
        do {
          if (this.peek().type === 'punct' && this.peek().value === ']') break;
          arr.push(this.parseOr());
        } while (this.match('punct', ','));
        if (!this.match('punct', ']')) throw new Error("SyntaxError: expected ']'");
      }
      return arr;
    }
    if (t.type === 'id') {
      this.consume();
      if (t.value === 'True') return true;
      if (t.value === 'False') return false;
      if (t.value === 'None') return null;

      if (this.match('punct', '(')) {
        const args = this.parseArgs();
        return this.callBuiltin(t.value, args);
      }

      if (!(t.value in this.env)) {
        throw new Error(`NameError: name '${t.value}' is not defined`);
      }
      return this.env[t.value];
    }
    throw new Error(`SyntaxError: unexpected token '${t.value}'`);
  }

  private callBuiltin(name: string, args: PyVal[]): PyVal {
    switch (name) {
      case 'len':
        if (args.length !== 1) throw new Error('TypeError: len() takes exactly one argument');
        if (typeof args[0] === 'string' || Array.isArray(args[0])) return args[0].length;
        throw new Error('TypeError: object has no len()');
      case 'range': {
        if (args.length < 1 || args.length > 3) throw new Error('TypeError: invalid range() arguments');
        const nums = args.map((a) => Math.trunc(Number(a)));
        const start = nums.length === 1 ? 0 : nums[0];
        const stop = nums.length === 1 ? nums[0] : nums[1];
        const step = nums.length === 3 ? nums[2] : 1;
        if (step === 0) throw new Error('ValueError: range() arg 3 must not be zero');
        const seq: number[] = [];
        if (step > 0) {
          for (let x = start; x < stop; x += step) {
            seq.push(x);
            if (seq.length > 5000) throw new Error('RuntimeError: range limit exceeded');
          }
        } else {
          for (let x = start; x > stop; x += step) {
            seq.push(x);
            if (seq.length > 5000) throw new Error('RuntimeError: range limit exceeded');
          }
        }
        return seq;
      }
      case 'int':
        return Math.trunc(Number(args[0]));
      case 'str':
        return pyToString(args[0] ?? '');
      case 'abs':
        return Math.abs(Number(args[0]));
      case 'min':
        return Math.min(...args.map(Number));
      case 'max':
        return Math.max(...args.map(Number));
      case 'sum':
        if (!Array.isArray(args[0])) throw new Error('TypeError: sum() expects a list');
        return args[0].reduce<number>((acc, x) => acc + Number(x), 0);
      case 'print':
        this.stdout.push(args.map(pyToString).join(' '));
        return null;
      default:
        throw new Error(`NameError: function '${name}' is not allowed or defined`);
    }
  }
}

interface Stmt {
  indent: number;
  text: string;
  lineNo: number;
}

function evalExpr(expr: string, env: Record<string, PyVal>, stdout: string[]): PyVal {
  const tokens = tokenizeExpr(expr);
  return new ExprParser(tokens, env, stdout).parse();
}

function splitTopLevelAssignment(text: string): { lhs: string; op: string; rhs: string } | null {
  let inStr: string | null = null;
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (ch === '\\') i++;
      else if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inStr = ch;
      continue;
    }
    if ('(['.includes(ch)) depth++;
    if (')]'.includes(ch)) depth--;
    if (depth === 0) {
      const two = text.slice(i, i + 2);
      if (['+=', '-=', '*='].includes(two)) {
        return { lhs: text.slice(0, i).trim(), op: two, rhs: text.slice(i + 2).trim() };
      }
      if (ch === '=' && text[i + 1] !== '=' && !['!', '<', '>'].includes(text[i - 1] || '')) {
        return { lhs: text.slice(0, i).trim(), op: '=', rhs: text.slice(i + 1).trim() };
      }
    }
  }
  return null;
}

function stripComment(line: string): string {
  let inStr: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inStr) {
      if (ch === '\\') i++;
      else if (ch === inStr) inStr = null;
    } else if (ch === '"' || ch === "'") {
      inStr = ch;
    } else if (ch === '#') {
      return line.slice(0, i);
    }
  }
  return line;
}

export function executeRestrictedPython(
  code: string,
  inputOverrides?: Record<string, unknown>,
  maxSteps = 5000,
): { stdout: string; error?: string } {
  for (const pat of FORBIDDEN_PATTERNS) {
    if (pat.test(code)) {
      return { stdout: '', error: `SecurityError: disallowed construct (${pat.source})` };
    }
  }

  let rawLines = code.replace(/\r\n/g, '\n').split('\n');
  if (inputOverrides) {
    rawLines = rawLines.map((line) => {
      for (const [key, val] of Object.entries(inputOverrides)) {
        if (new RegExp(`^${key}\\s*=`).test(line.trimStart())) {
          const indentMatch = line.match(/^(\s*)/);
          const indent = indentMatch ? indentMatch[1] : '';
          return `${indent}${key} = ${JSON.stringify(val)
            .replace(/\btrue\b/g, 'True')
            .replace(/\bfalse\b/g, 'False')
            .replace(/\bnull\b/g, 'None')}`;
        }
      }
      return line;
    });
  }

  const stmts: Stmt[] = [];
  rawLines.forEach((raw, idx) => {
    const cleaned = stripComment(raw);
    if (!cleaned.trim()) return;
    const indent = cleaned.length - cleaned.trimStart().length;
    stmts.push({ indent, text: cleaned.trim(), lineNo: idx + 1 });
  });

  const env: Record<string, PyVal> = {};
  const stdout: string[] = [];
  const defs: Record<string, { start: number; end: number; indent: number }> = {};
  let steps = 0;

  function execBlock(startIdx: number, expectedIndent: number, endBound = stmts.length): number {
    let i = startIdx;
    while (i < endBound) {
      const stmt = stmts[i];
      if (stmt.indent < expectedIndent) break;
      if (stmt.indent > expectedIndent) {
        throw new Error(`IndentationError on line ${stmt.lineNo}`);
      }
      steps++;
      if (steps > maxSteps) {
        throw new Error('TimeoutError: maximum execution steps exceeded (possible infinite loop)');
      }

      const txt = stmt.text;
      if (txt === 'pass') {
        i++;
        continue;
      }
      if (txt === 'break') throw new BreakSignal();
      if (txt === 'continue') throw new ContinueSignal();

      const defMatch = txt.match(/^def\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(\s*\)\s*:$/);
      if (defMatch) {
        const fnName = defMatch[1];
        const bodyStart = i + 1;
        let blockEnd = bodyStart;
        while (blockEnd < endBound && stmts[blockEnd].indent > expectedIndent) blockEnd++;
        if (bodyStart < blockEnd) {
          defs[fnName] = { start: bodyStart, end: blockEnd, indent: stmts[bodyStart].indent };
        }
        i = blockEnd;
        continue;
      }

      const callMatch = txt.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*\(\s*\)$/);
      if (callMatch && defs[callMatch[1]]) {
        const fn = defs[callMatch[1]];
        execBlock(fn.start, fn.indent, fn.end);
        i++;
        continue;
      }

      if (txt.startsWith('if ') && txt.endsWith(':')) {
        let taken = isTruthy(evalExpr(txt.slice(3, -1).trim(), env, stdout));
        let nextIdx = i + 1;
        const bodyIndent = nextIdx < endBound ? stmts[nextIdx].indent : expectedIndent + 4;

        if (taken && nextIdx < endBound && stmts[nextIdx].indent > expectedIndent) {
          nextIdx = execBlock(nextIdx, bodyIndent, endBound);
        } else {
          while (nextIdx < endBound && stmts[nextIdx].indent > expectedIndent) nextIdx++;
        }

        while (
          nextIdx < endBound &&
          stmts[nextIdx].indent === expectedIndent &&
          ((stmts[nextIdx].text.startsWith('elif ') && stmts[nextIdx].text.endsWith(':')) ||
            stmts[nextIdx].text === 'else:')
        ) {
          const branch = stmts[nextIdx];
          let runBranch = false;
          if (!taken) {
            if (branch.text === 'else:') runBranch = true;
            else runBranch = isTruthy(evalExpr(branch.text.slice(5, -1).trim(), env, stdout));
          }
          nextIdx++;
          const branchBodyIndent = nextIdx < endBound ? stmts[nextIdx].indent : expectedIndent + 4;
          if (runBranch && nextIdx < endBound && stmts[nextIdx].indent > expectedIndent) {
            taken = true;
            nextIdx = execBlock(nextIdx, branchBodyIndent, endBound);
          } else {
            if (runBranch) taken = true;
            while (nextIdx < endBound && stmts[nextIdx].indent > expectedIndent) nextIdx++;
          }
        }
        i = nextIdx;
        continue;
      }

      const forMatch = txt.match(/^for\s+([A-Za-z_][A-Za-z0-9_]*)\s+in\s+(.+):$/);
      if (forMatch) {
        const varName = forMatch[1];
        const iterable = evalExpr(forMatch[2].trim(), env, stdout);
        const items: PyVal[] =
          typeof iterable === 'string'
            ? iterable.split('')
            : Array.isArray(iterable)
              ? iterable
              : (() => {
                  throw new Error(`TypeError on line ${stmt.lineNo}: object is not iterable`);
                })();

        const bodyStart = i + 1;
        let blockEnd = bodyStart;
        while (blockEnd < endBound && stmts[blockEnd].indent > expectedIndent) blockEnd++;

        if (bodyStart < blockEnd) {
          const bodyIndent = stmts[bodyStart].indent;
          for (const item of items) {
            env[varName] = item;
            try {
              execBlock(bodyStart, bodyIndent, blockEnd);
            } catch (sig) {
              if (sig instanceof ContinueSignal) continue;
              if (sig instanceof BreakSignal) break;
              throw sig;
            }
          }
        }
        i = blockEnd;
        continue;
      }

      if (txt.startsWith('while ') && txt.endsWith(':')) {
        const condExpr = txt.slice(6, -1).trim();
        const bodyStart = i + 1;
        let blockEnd = bodyStart;
        while (blockEnd < endBound && stmts[blockEnd].indent > expectedIndent) blockEnd++;

        if (bodyStart < blockEnd) {
          const bodyIndent = stmts[bodyStart].indent;
          while (isTruthy(evalExpr(condExpr, env, stdout))) {
            steps++;
            if (steps > maxSteps) {
              throw new Error('TimeoutError: maximum execution steps exceeded (possible infinite loop)');
            }
            try {
              execBlock(bodyStart, bodyIndent, blockEnd);
            } catch (sig) {
              if (sig instanceof ContinueSignal) continue;
              if (sig instanceof BreakSignal) break;
              throw sig;
            }
          }
        }
        i = blockEnd;
        continue;
      }

      const assign = splitTopLevelAssignment(txt);
      if (assign) {
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(assign.lhs)) {
          throw new Error(`SyntaxError on line ${stmt.lineNo}: invalid assignment target`);
        }
        const rhsVal = evalExpr(assign.rhs, env, stdout);
        if (assign.op === '=') {
          env[assign.lhs] = rhsVal;
        } else {
          const prev = env[assign.lhs];
          if (assign.op === '+=') {
            if (typeof prev === 'string' && typeof rhsVal === 'string') env[assign.lhs] = prev + rhsVal;
            else env[assign.lhs] = Number(prev) + Number(rhsVal);
          } else if (assign.op === '-=') {
            env[assign.lhs] = Number(prev) - Number(rhsVal);
          } else if (assign.op === '*=') {
            env[assign.lhs] = Number(prev) * Number(rhsVal);
          }
        }
        i++;
        continue;
      }

      evalExpr(txt, env, stdout);
      i++;
    }
    return i;
  }

  try {
    if (stmts.length > 0) {
      execBlock(0, stmts[0].indent);
    }
    return { stdout: stdout.join('\n').trim() };
  } catch (err) {
    return {
      stdout: stdout.join('\n').trim(),
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export function validateFinalSubmission(
  submittedCode: string,
  submittedWord: string,
  expectedOutput: string,
  hiddenTestCases: HiddenTestCase[],
): ValidationResult {
  const cleanWord = submittedWord.trim().toUpperCase();
  const cleanExpected = expectedOutput.trim().toUpperCase();

  // Check primary execution first
  const primaryRun = executeRestrictedPython(submittedCode);
  if (primaryRun.error) {
    return {
      passed: false,
      stdout: primaryRun.stdout,
      error: primaryRun.error,
      testResults: [],
    };
  }

  // Reject trivial hardcoded print("GOLD") when code lacks control flow
  const hasLoopOrCond = /\bfor\b|\bwhile\b|\bif\b/.test(submittedCode);
  if (!hasLoopOrCond) {
    return {
      passed: false,
      stdout: primaryRun.stdout,
      error: 'ValidationError: Solution must preserve the program logic rather than hardcoding the output.',
      testResults: [],
    };
  }

  const cases =
    hiddenTestCases.length > 0
      ? hiddenTestCases
      : [{ inputs: {}, expected_output: expectedOutput }];

  const testResults = cases.map((tc, index) => {
    const res = executeRestrictedPython(submittedCode, tc.inputs);
    const passed = !res.error && res.stdout.trim().toUpperCase() === tc.expected_output.trim().toUpperCase();
    return {
      caseIndex: index + 1,
      passed,
      actual: res.stdout.trim(),
      expected: tc.expected_output,
      error: res.error,
    };
  });

  const allTestsPassed = testResults.every((t) => t.passed);
  const wordMatches = cleanWord === cleanExpected;

  if (!allTestsPassed) {
    return {
      passed: false,
      stdout: primaryRun.stdout,
      error: 'One or more hidden test cases failed. Ensure you fixed the actual logic, not just the visible sample.',
      testResults,
    };
  }

  if (!wordMatches) {
    return {
      passed: false,
      stdout: primaryRun.stdout,
      error: 'Your code passed all logic tests, but the entered Secret Treasure Word does not match the program output.',
      testResults,
    };
  }

  return {
    passed: true,
    stdout: primaryRun.stdout,
    testResults,
  };
}
