export interface ScoreConfig {
  round1_points: number;
  round2_points: number;
  round3_points: number;
  hint_penalty: number;
  incorrect_penalty: number;
}

export function calculateAttemptScore(params: {
  completedRoundNumbers: number[];
  hintsUsedCount: number;
  incorrectAttemptsCount: number;
  roundPointsOverrides?: Record<number, number | null>;
  hintPenaltiesSum?: number;
  incorrectPenaltiesSum?: number;
  config: ScoreConfig;
}): number {
  const { completedRoundNumbers, config, roundPointsOverrides } = params;
  let earned = 0;
  for (const r of completedRoundNumbers) {
    const override = roundPointsOverrides?.[r];
    if (typeof override === 'number') {
      earned += override;
    } else if (r === 1) {
      earned += config.round1_points;
    } else if (r === 2) {
      earned += config.round2_points;
    } else if (r === 3) {
      earned += config.round3_points;
    }
  }

  const hintDeduction =
    typeof params.hintPenaltiesSum === 'number'
      ? params.hintPenaltiesSum
      : params.hintsUsedCount * config.hint_penalty;

  const incorrectDeduction =
    typeof params.incorrectPenaltiesSum === 'number'
      ? params.incorrectPenaltiesSum
      : params.incorrectAttemptsCount * config.incorrect_penalty;

  return Math.max(0, earned - hintDeduction - incorrectDeduction);
}
