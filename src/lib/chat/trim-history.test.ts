import { describe, expect, it } from "vitest";
import { MAX_HISTORY_TURNS, trimHistory } from "./trim-history";
import { MAX_REQUEST_TURNS } from "./limits";
import type { ChatTurn } from "./types";

describe("trimHistory", () => {
  it("keeps long conversations within the API request limit", () => {
    const turns: ChatTurn[] = Array.from({ length: 41 }, (_, index) => ({
      role: index % 2 === 0 ? "user" : "assistant",
      content: String(index),
    }));

    const trimmed = trimHistory(turns);

    expect(MAX_HISTORY_TURNS).toBeLessThanOrEqual(MAX_REQUEST_TURNS);
    expect(trimmed.length).toBeLessThanOrEqual(MAX_REQUEST_TURNS);
    expect(trimmed.at(-1)).toEqual(turns.at(-1));
  });

  it("keeps only the last turns", () => {
    const turns: ChatTurn[] = [
      { role: "user", content: "1" },
      { role: "assistant", content: "2" },
      { role: "user", content: "3" },
      { role: "assistant", content: "4" },
    ];

    expect(trimHistory(turns, 2)).toEqual([
      { role: "user", content: "3" },
      { role: "assistant", content: "4" },
    ]);
  });

  it("drops leading assistant turns so the history starts with the user", () => {
    const turns: ChatTurn[] = [
      { role: "assistant", content: "saludo" },
      { role: "user", content: "hola" },
      { role: "assistant", content: "respuesta" },
    ];

    expect(trimHistory(turns, 3)).toEqual([
      { role: "user", content: "hola" },
      { role: "assistant", content: "respuesta" },
    ]);
  });

  it("returns an empty history when there is no user turn", () => {
    expect(trimHistory([{ role: "assistant", content: "solo yo" }])).toEqual([]);
  });
});
