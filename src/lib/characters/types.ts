export interface Character {
  readonly slug: string;
  readonly name: string;
  readonly era: string;
  readonly summary: string;
  readonly greeting: string;
  // Voice, works and knowledge limits, injected into the system prompt.
  readonly persona: string;
}
