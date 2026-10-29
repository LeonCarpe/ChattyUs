import OpenAI from "openai";
import type { ChatTurn } from "@/lib/chat/types";

// Groq exposes an OpenAI-compatible endpoint. Switching provider later
// means changing these env vars, not the code.
const GROQ_BASE_URL = "https://api.groq.com/openai/v1";
const DEFAULT_MODEL = "openai/gpt-oss-120b";
const MAX_OUTPUT_TOKENS = 400;
// SDK defaults are 10 min and 2 retries: far beyond what a chat user waits
// or what a serverless function should stay billed for.
const REQUEST_TIMEOUT_MS = 20_000;
const MAX_RETRIES = 1;

export function createLlmClient(): OpenAI {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY no está definida");
  }
  return new OpenAI({ apiKey, baseURL: GROQ_BASE_URL, timeout: REQUEST_TIMEOUT_MS, maxRetries: MAX_RETRIES });
}

export async function generateReply(
  client: OpenAI,
  systemPrompt: string,
  turns: readonly ChatTurn[],
): Promise<string> {
  const completion = await client.chat.completions.create({
    model: process.env.LLM_MODEL || DEFAULT_MODEL,
    max_tokens: MAX_OUTPUT_TOKENS,
    messages: [{ role: "system", content: systemPrompt }, ...turns],
  });

  const reply = completion.choices[0]?.message.content?.trim();
  if (!reply) {
    throw new Error("El modelo devolvió una respuesta vacía");
  }
  return reply;
}
