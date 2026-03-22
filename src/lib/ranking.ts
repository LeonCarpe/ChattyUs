// ─────────────────────────────────────────────
// Ranking Engine – Dr. Amor
// Computes quality score for each response.
// Called after: creator rating, outcome submission
// ─────────────────────────────────────────────

interface RankingSignals {
  creatorRating: number | null;      // 0-5 (avg of helpfulness/clarity/relevance)
  communityVoteCount: number;         // quality votes from other users
  advisorSuccessRate: number;         // 0-1 historical track record
  reasoningLength: number;            // char count (proxy for depth)
  hasPastExperience: boolean;         // explicit experience signal
  outcomeAlignment: boolean | null;   // null = no outcome yet; true = advisor recommendation matched actual choice
}

export function computeQualityScore(signals: RankingSignals): number {
  const outcomeBonus = signals.outcomeAlignment === true ? 2.0 : 1.0;

  const score =
    (signals.creatorRating ?? 0) * 3.0 +
    Math.min(signals.communityVoteCount, 10) * 0.4 +
    signals.advisorSuccessRate * 2.0 +
    Math.min(signals.reasoningLength / 400, 1) * 0.5 +
    (signals.hasPastExperience ? 0.5 : 0);

  return parseFloat((score * outcomeBonus).toFixed(4));
}

// Calculates new success rate for a user given an additional outcome
export function recalcSuccessRate(
  positiveOutcomes: number,
  totalOutcomes: number,
  newOutcomeIsPositive: boolean,
): number {
  const newPositive = positiveOutcomes + (newOutcomeIsPositive ? 1 : 0);
  const newTotal = totalOutcomes + 1;
  return newTotal === 0 ? 0 : newPositive / newTotal;
}
