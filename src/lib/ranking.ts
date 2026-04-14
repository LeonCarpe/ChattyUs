// ─────────────────────────────────────────────
// Ranking Engine – Chatty Us
// Computes quality score for each response.
// Called after: creator rating, community vote, outcome submission
// ─────────────────────────────────────────────

// ── Weights & limits ──────────────────────────
const CREATOR_RATING_WEIGHT   = 3.0;  // Highest signal: author of the case
const COMMUNITY_VOTE_WEIGHT   = 0.4;  // Per vote, diminishing returns after cap
const MAX_COMMUNITY_VOTES     = 10;   // Cap to prevent coordinated vote inflation
const ADVISOR_SUCCESS_WEIGHT  = 2.0;  // Historical track record of the advisor
const NEUTRAL_SUCCESS_RATE    = 0.5;  // Bayesian prior for advisors with no outcome data yet
const MAX_REASONING_CHARS     = 400;  // Chars needed for full depth bonus
const REASONING_DEPTH_WEIGHT  = 0.5;  // Bonus for substantive reasoning
const EXPERIENCE_BONUS        = 0.5;  // Bonus for sharing a personal experience
const OUTCOME_BONUS_MULT      = 2.0;  // Multiplier when response aligned with actual outcome

// ── Cron job thresholds (exported for cron routes) ──
export const CRON_AI_MIN_AGE_HOURS       = 2;   // Wait before AI responds
export const CRON_FOLLOWUP_MIN_AGE_DAYS  = 3;   // Days before follow-up email
export const CRON_CLEANUP_MIN_AGE_DAYS   = 30;  // Days before archiving open cases

// ── Rate limits ───────────────────────────────
export const MAX_CASES_PER_DAY       = 3;
export const MAX_RESPONSES_PER_DAY   = 10;
export const MAX_SIGNUP_PER_IP_HOUR  = 5;

interface RankingSignals {
  creatorRating:         number | null;  // 1-5, rated by case author; null = not rated yet
  communityVoteCount:    number;         // quality votes from the community
  advisorSuccessRate:    number;         // 0-1 historical track record
  advisorTotalOutcomes?: number;         // total outcomes for the advisor (0 = no data yet)
  reasoningLength:       number;         // char count (proxy for depth)
  hasPastExperience:     boolean;        // advisor shared a personal experience
  outcomeAlignment:      boolean | null; // null = no outcome yet
}

export function computeQualityScore(signals: RankingSignals): number {
  const outcomeBonus = signals.outcomeAlignment === true ? OUTCOME_BONUS_MULT : 1.0;

  // Use neutral prior (0.5) for advisors with no outcome history so new advisors
  // aren't systematically penalized vs experienced ones from the start
  const effectiveSuccessRate =
    (signals.advisorTotalOutcomes ?? 0) === 0
      ? NEUTRAL_SUCCESS_RATE
      : signals.advisorSuccessRate;

  const score =
    (signals.creatorRating ?? 0) * CREATOR_RATING_WEIGHT +
    Math.min(signals.communityVoteCount, MAX_COMMUNITY_VOTES) * COMMUNITY_VOTE_WEIGHT +
    effectiveSuccessRate * ADVISOR_SUCCESS_WEIGHT +
    Math.min(signals.reasoningLength / MAX_REASONING_CHARS, 1) * REASONING_DEPTH_WEIGHT +
    (signals.hasPastExperience ? EXPERIENCE_BONUS : 0);

  return parseFloat((score * outcomeBonus).toFixed(4));
}

// Calculates new success rate for a user given one additional outcome
export function recalcSuccessRate(
  positiveOutcomes:     number,
  totalOutcomes:        number,
  newOutcomeIsPositive: boolean,
): number {
  const newPositive = positiveOutcomes + (newOutcomeIsPositive ? 1 : 0);
  const newTotal    = totalOutcomes + 1;
  return parseFloat((newPositive / newTotal).toFixed(4));
}
