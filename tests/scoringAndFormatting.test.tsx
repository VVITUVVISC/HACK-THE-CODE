import { describe, expect, it } from 'vitest';
import { calculateAttemptScore } from '../supabase/functions/_shared/scoring';
import { formatDurationSeconds, formatEventDateIST } from '../src/utils/formatters';

describe('Scoring & Formatters', () => {
  const defaultCfg = {
    round1_points: 20,
    round2_points: 30,
    round3_points: 50,
    hint_penalty: 10,
    incorrect_penalty: 2,
  };

  it('computes 100 points for clean completion of all 3 rounds', () => {
    const score = calculateAttemptScore({
      completedRoundNumbers: [1, 2, 3],
      hintsUsedCount: 0,
      incorrectAttemptsCount: 0,
      config: defaultCfg,
    });
    expect(score).toBe(100);
  });

  it('deducts hint and incorrect penalties accurately and never drops below 0', () => {
    const partial = calculateAttemptScore({
      completedRoundNumbers: [1, 2],
      hintsUsedCount: 1,
      incorrectAttemptsCount: 3,
      config: defaultCfg,
    });
    expect(partial).toBe(20 + 30 - 10 - 6);

    const floored = calculateAttemptScore({
      completedRoundNumbers: [],
      hintsUsedCount: 2,
      incorrectAttemptsCount: 5,
      config: defaultCfg,
    });
    expect(floored).toBe(0);
  });

  it('formats durations and IST dates properly', () => {
    expect(formatDurationSeconds(900)).toBe('15:00');
    expect(formatDurationSeconds(59)).toBe('00:59');
    expect(formatEventDateIST('2026-12-15')).toContain('2026');
  });
});
