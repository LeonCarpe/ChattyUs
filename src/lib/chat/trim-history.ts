import type { ChatTurn } from "./types";

export const MAX_HISTORY_TURNS = 12;

// Keeps the last turns and drops leading assistant turns, so the model
// always sees the conversation start with the user.
export function trimHistory(
  turns: readonly ChatTurn[],
  maxTurns: number = MAX_HISTORY_TURNS,
): ChatTurn[] {
  const recent = turns.slice(-maxTurns);
  const firstUserIndex = recent.findIndex((turn) => turn.role === "user");
  return firstUserIndex === -1 ? [] : recent.slice(firstUserIndex);
}
