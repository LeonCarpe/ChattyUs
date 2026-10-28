import { z } from "zod";
import { getCharacter } from "@/lib/characters/registry";
import { buildSystemPrompt } from "@/lib/characters/prompt";
import { createLlmClient, generateReply } from "@/lib/ai/llm";
import { trimHistory } from "@/lib/chat/trim-history";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";

const MAX_MESSAGE_LENGTH = 1000;
const MAX_REQUEST_TURNS = 30;
const MAX_SLUG_LENGTH = 100;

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
