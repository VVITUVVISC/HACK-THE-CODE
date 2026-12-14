export function normalizeToken(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

const OPERATOR_ALIASES: Record<string, string[]> = {
  '%': ['%', 'mod', 'modulo', 'modulus', 'modulo operator', 'modulus operator', 'remainder', 'remainder operator'],
  '&&': ['&&', 'and', 'logical and', 'logical-and', 'and operator'],
  '&': ['&', 'bitwise and', 'bitwise &', 'bit and'],
};

const NUMBER_WORDS: Record<string, string> = {
  zero: '0',
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
  ten: '10',
};

export function normalizeOperator(raw: string): string {
  const norm = normalizeToken(raw);
  for (const [canonical, aliases] of Object.entries(OPERATOR_ALIASES)) {
    if (aliases.includes(norm)) return canonical;
  }
  return norm;
}

export function normalizeRemainder(raw: string): string {
  const norm = normalizeToken(raw).replace(/^remainder\s*/, '');
  return NUMBER_WORDS[norm] ?? norm;
}

export interface DualRound2Result {
  valid: boolean;
  reason?: string;
}

export function validateRound2DualAnswer(params: {
  submittedOperator: string;
  submittedRemainder: string;
  expectedOperators: string[];
  expectedRemainders: string[];
}): DualRound2Result {
  const opNorm = normalizeOperator(params.submittedOperator);
  const remNorm = normalizeRemainder(params.submittedRemainder);

  const allowedOps = new Set(params.expectedOperators.map(normalizeOperator));
  const allowedRems = new Set(params.expectedRemainders.map(normalizeRemainder));

  const opOk = allowedOps.has(opNorm);
  const remOk = allowedRems.has(remNorm);

  // Never reveal partial correctness (Section 10A)
  if (!opOk || !remOk) {
    return {
      valid: false,
      reason: 'WRONG_ROUND2_ANSWER',
    };
  }

  return { valid: true };
}
