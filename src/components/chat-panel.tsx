"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import type { ChatTurn } from "@/lib/chat/types";

// Turns *texto* into italics (titles of works). Plain text stays plain.
// Rendered as React nodes, never as HTML.
function renderEmphasis(text: string): ReactNode[] {
  return text.split(/(\*[^*\n]+\*)/g).map((part, index) =>
    part.length > 2 && part.startsWith("*") && part.endsWith("*") ? (
      <em key={index}>{part.slice(1, -1)}</em>
    ) : (
      part
    ),
  );
}

interface ChatReply {
  readonly reply: string;
}

interface ChatPanelProps {
  readonly characterSlug: string;
  readonly characterName: string;
  readonly greeting: string;
}

const GENERIC_ERROR = "No se pudo obtener respuesta. Inténtalo de nuevo.";
const RATE_LIMIT_ERROR = "Has enviado demasiados mensajes seguidos. Espera un momento.";
const MAX_MESSAGE_LENGTH = 1000;
const TOO_MANY_REQUESTS = 429;

export function ChatPanel({ characterSlug, characterName, greeting }: ChatPanelProps) {
  const [turns, setTurns] = useState<readonly ChatTurn[]>([]);
  const [draft, setDraft] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const content = draft.trim();
    if (content === "" || isPending) {
      return;
    }

    const nextTurns: readonly ChatTurn[] = [...turns, { role: "user", content }];
    setTurns(nextTurns);
    setDraft("");
    setIsPending(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ characterSlug, messages: nextTurns }),
      });
      if (response.status === TOO_MANY_REQUESTS) {
        setErrorMessage(RATE_LIMIT_ERROR);
        return;
      }
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = (await response.json()) as ChatReply;
      setTurns((previous) => [...previous, { role: "assistant", content: data.reply }]);
    } catch {
      setErrorMessage(GENERIC_ERROR);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <section aria-labelledby="chat-heading" className="flex flex-col gap-8">
      <h2 id="chat-heading" className="sr-only">
        Conversación con {characterName}
      </h2>

      <ol aria-live="polite" className="flex flex-col gap-7">
        <li className="max-w-[92%] whitespace-pre-wrap border-l-2 border-[var(--color-accent)] pl-5 font-serif text-xl leading-relaxed text-[var(--color-ink)]">
          {greeting}
        </li>
        {turns.map((turn, index) => (
          <li
            key={index}
            className={
              turn.role === "user"
                ? "ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[var(--color-ink)] px-5 py-3 font-sans text-[var(--color-paper)]"
                : "max-w-[92%] whitespace-pre-wrap border-l-2 border-[var(--color-accent)] pl-5 font-serif text-xl leading-relaxed text-[var(--color-ink)]"
            }
          >
            {renderEmphasis(turn.content)}
          </li>
        ))}
        {isPending && (
          <li className="pl-5 text-sm italic text-[var(--color-muted)]">{characterName} está escribiendo…</li>
        )}
      </ol>

      {errorMessage && (
        <p role="alert" className="border-l-4 border-[var(--color-alarm)] bg-[var(--color-alarm-soft)] p-4 text-sm text-[var(--color-ink)]">
          {errorMessage}
        </p>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 border-t border-[var(--color-rule)] pt-8">
        <label htmlFor="chat-message" className="text-xs font-medium uppercase tracking-widest text-[var(--color-muted)]">
          Tu mensaje
        </label>
        <textarea
          id="chat-message"
          name="message"
          rows={3}
          maxLength={MAX_MESSAGE_LENGTH}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="w-full resize-y border-b border-[var(--color-rule)] bg-transparent px-1 py-3 font-serif text-lg text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]/30"
        />
        <button
          type="submit"
          disabled={isPending || draft.trim() === ""}
          className="self-end rounded-full bg-[var(--color-accent)] px-7 py-3 text-sm font-medium uppercase tracking-wider text-white transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-paper)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isPending ? "Respondiendo…" : "Enviar"}
        </button>
      </form>
    </section>
  );
}
