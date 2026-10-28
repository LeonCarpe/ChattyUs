import { describe, expect, it } from "vitest";
import { CHARACTERS, getCharacter } from "./registry";
import { buildSystemPrompt } from "./prompt";

describe("character registry", () => {
  it("ships at least ten characters", () => {
    expect(CHARACTERS.length).toBeGreaterThanOrEqual(10);
  });

  it("gives every character a unique slug and non-empty text fields", () => {
    const slugs = CHARACTERS.map((character) => character.slug);
    expect(new Set(slugs).size).toBe(slugs.length);

    for (const character of CHARACTERS) {
      expect(character.name.trim()).not.toBe("");
      expect(character.greeting.trim()).not.toBe("");
      expect(character.persona.trim()).not.toBe("");
    }
  });

  it("returns undefined for an unknown slug", () => {
    expect(getCharacter("no-existe")).toBeUndefined();
  });

  it("puts the character name and the AI-recreation rule into the system prompt", () => {
    const character = getCharacter("curie");
    if (!character) {
      throw new Error("falta el personaje curie");
    }

    const prompt = buildSystemPrompt(character);

    expect(prompt).toContain("Marie Curie");
    expect(prompt).toContain("recreación de inteligencia artificial");
  });
});
