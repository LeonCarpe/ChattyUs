import { z } from "zod";
import { getCharacter } from "@/lib/characters/registry";
import { buildSystemPrompt } from "@/lib/characters/prompt";
import { createLlmClient, generateReply } from "@/lib/ai/llm";
import { trimHistory } from "@/lib/chat/trim-history";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { MAX_MESSAGE_LENGTH, MAX_REQUEST_BYTES, MAX_REQUEST_TURNS } from "@/lib/chat/limits";

const MAX_SLUG_LENGTH = 100;
const PAYLOAD_TOO_LARGE = 413;

const turnSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH),
});

const requestSchema = z
  .object({
    characterSlug: z.string().min(1).max(MAX_SLUG_LENGTH),
    messages: z.array(turnSchema).min(1).max(MAX_REQUEST_TURNS),
  })
  .refine((body) => body.messages.at(-1)?.role === "user", {
    message: "El último mensaje debe ser del usuario",
  });

export async function POST(request: Request): Promise<Response> {
  const limit = checkRateLimit(clientKey(request));
  if (!limit.allowed) {
    return Response.json(
      { error: "Demasiadas consultas. Espera un momento." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  // Reject oversized bodies before parsing them into memory.
  // ponytail: trusts Content-Length; chunked bodies without it still get parsed, Zod caps them after.
  if (Number(request.headers.get("content-length")) > MAX_REQUEST_BYTES) {
    return Response.json({ error: "Entrada demasiado grande" }, { status: PAYLOAD_TOO_LARGE });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Entrada no válida" }, { status: 400 });
  }

  const character = getCharacter(parsed.data.characterSlug);
  if (!character) {
    return Response.json({ error: "Personaje no encontrado" }, { status: 404 });
  }

  try {
    const reply = await generateReply(
      createLlmClient(),
      buildSystemPrompt(character),
      trimHistory(parsed.data.messages),
    );
    return Response.json({ reply });
  } catch (error: unknown) {
    console.error("chat: fallo al generar respuesta", { character: character.slug, error });
    return Response.json({ error: "No se pudo generar la respuesta" }, { status: 502 });
  }
}
