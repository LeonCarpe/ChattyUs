import { describe, expect, it } from "vitest";
import { trimHistory } from "./trim-history";
import type { ChatTurn } from "./types";

describe("trimHistory", () => {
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
