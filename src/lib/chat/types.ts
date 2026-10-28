export interface ChatTurn {
  readonly role: "user" | "assistant";
  readonly content: string;
}
