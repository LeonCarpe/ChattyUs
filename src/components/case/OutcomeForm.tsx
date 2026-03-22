"use client";

import { useState, useTransition } from "react";
import { submitOutcome } from "@/lib/actions/outcomes";
import type { OutcomeRating } from "@/types";
import { Loader2, CheckCircle2 } from "lucide-react";

interface OutcomeFormProps {
  caseId: string;
  optionC?: string;
  responseIds: string[];
}

const OUTCOME_OPTIONS: { value: OutcomeRating; label: string; emoji: string }[] = [
  { value: "POSITIVE", label: "Fue bien", emoji: "✓" },
  { value: "MIXED", label: "Resultado mixto", emoji: "≈" },
  { value: "NEGATIVE", label: "No funcionó", emoji: "✗" },
];

type ChosenOption = "A" | "B" | "C" | "OTHER";

export function OutcomeForm({ caseId, optionC, responseIds }: OutcomeFormProps) {
  const [isPending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  const [chosenOption, setChosenOption] = useState<ChosenOption | null>(null);
  const [outcomeRating, setOutcomeRating] = useState<OutcomeRating | null>(null);
  const [description, setDescription] = useState("");
  const [helpfulIds, setHelpfulIds] = useState<string[]>([]);

  const toggleHelpful = (id: string) => {
    setHelpfulIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 5),
    );
  };

  const handleSubmit = () => {
    if (!chosenOption || !outcomeRating) return;
    setError(null);
    startTransition(async () => {
      try {
        await submitOutcome({
          caseId,
          chosenOption,
          outcomeRating,
          description: description || undefined,
          helpfulResponseIds: helpfulIds,
        });
        setSubmitted(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Error al registrar el resultado");
      }
    });
  };

  if (submitted) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          fontSize: "0.875rem",
          color: "var(--color-success)",
          fontWeight: 600,
        }}
      >
        <CheckCircle2 size={16} />
        Resultado registrado. El caso ha sido marcado como resuelto.
      </div>
    );
  }

  if (!expanded) {
    return (
      <button
        onClick={() => setExpanded(true)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "0.375rem",
          background: "var(--color-info)",
          border: "none",
          color: "white",
          fontWeight: 600,
          fontSize: "0.875rem",
          padding: "0.5rem 1.125rem",
          borderRadius: "var(--radius-md)",
          cursor: "pointer",
        }}
      >
        Registrar resultado
      </button>
    );
  }

  const optionChoices: { value: ChosenOption; label: string }[] = [
    { value: "A", label: "Opción A" },
    { value: "B", label: "Opción B" },
    ...(optionC ? [{ value: "C" as ChosenOption, label: "Opción C" }] : []),
    { value: "OTHER", label: "Otra cosa" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* Which option */}
      <div>
        <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--color-text)", marginBottom: "0.5rem" }}>
          ¿Qué opción elegiste?
        </p>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {optionChoices.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setChosenOption(value)}
              style={{
                padding: "0.4rem 0.875rem",
                borderRadius: "var(--radius-sm)",
                border: `2px solid ${chosenOption === value ? "var(--color-primary)" : "var(--color-border-strong)"}`,
                background: chosenOption === value ? "var(--color-primary-light)" : "var(--color-card)",
                color: chosenOption === value ? "var(--color-primary)" : "var(--color-text-muted)",
                fontWeight: 600,
                fontSize: "0.875rem",
                cursor: "pointer",
                transition: "all 150ms",
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Outcome rating */}
      <div>
        <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--color-text)", marginBottom: "0.5rem" }}>
          ¿Cómo salió?
        </p>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {OUTCOME_OPTIONS.map(({ value, label, emoji }) => (
            <button
              key={value}
              type="button"
              onClick={() => setOutcomeRating(value)}
              style={{
                flex: 1,
                padding: "0.5rem",
                borderRadius: "var(--radius-sm)",
                border: `2px solid ${outcomeRating === value ? "var(--color-primary)" : "var(--color-border-strong)"}`,
                background: outcomeRating === value ? "var(--color-primary-light)" : "var(--color-card)",
                color: outcomeRating === value ? "var(--color-primary)" : "var(--color-text-muted)",
                fontWeight: 600,
                fontSize: "0.8125rem",
                cursor: "pointer",
                transition: "all 150ms",
                textAlign: "center",
              }}
            >
              <span style={{ display: "block", fontSize: "1rem" }}>{emoji}</span>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Description */}
      <div>
        <label
          style={{
            display: "block",
            fontSize: "0.875rem",
            fontWeight: 600,
            color: "var(--color-text)",
            marginBottom: "0.375rem",
          }}
        >
          ¿Qué pasó exactamente? <span style={{ fontWeight: 400, color: "var(--color-text-faint)" }}>(opcional)</span>
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="Comparte el resultado con la comunidad…"
          style={{
            width: "100%",
            padding: "0.75rem",
            background: "var(--color-card)",
            border: "1px solid var(--color-border-strong)",
            borderRadius: "var(--radius-sm)",
            fontSize: "0.9375rem",
            color: "var(--color-text)",
            fontFamily: "var(--font-sans)",
            resize: "vertical",
            outline: "none",
          }}
        />
      </div>

      {/* Helpful responses (only if there are some) */}
      {responseIds.length > 0 && (
        <div>
          <p
            style={{
              fontSize: "0.875rem",
              fontWeight: 600,
              color: "var(--color-text)",
              marginBottom: "0.375rem",
            }}
          >
            ¿Qué consejos fueron más útiles? <span style={{ fontWeight: 400, color: "var(--color-text-faint)" }}>(hasta 5)</span>
          </p>
          <p
            style={{
              fontSize: "0.8125rem",
              color: "var(--color-text-faint)",
              marginBottom: "0.5rem",
            }}
          >
            Esto ayuda a mejorar la reputación de los mejores asesores.
          </p>
          <div style={{ display: "flex", gap: "0.375rem", flexWrap: "wrap" }}>
            {responseIds.map((id, i) => (
              <button
                key={id}
                type="button"
                onClick={() => toggleHelpful(id)}
                style={{
                  padding: "0.35rem 0.75rem",
                  borderRadius: "var(--radius-sm)",
                  border: `1px solid ${helpfulIds.includes(id) ? "var(--color-success)" : "var(--color-border)"}`,
                  background: helpfulIds.includes(id) ? "var(--color-success-light)" : "var(--color-card)",
                  color: helpfulIds.includes(id) ? "var(--color-success)" : "var(--color-text-faint)",
                  fontWeight: 600,
                  fontSize: "0.8125rem",
                  cursor: "pointer",
                  transition: "all 150ms",
                }}
              >
                Consejo #{i + 1}
              </button>
            ))}
          </div>
        </div>
      )}

      {error && (
        <p style={{ fontSize: "0.8125rem", color: "var(--color-error)" }}>{error}</p>
      )}

      <div style={{ display: "flex", gap: "0.625rem" }}>
        <button
          type="button"
          onClick={() => setExpanded(false)}
          style={{
            background: "transparent",
            border: "1px solid var(--color-border-strong)",
            color: "var(--color-text-muted)",
            fontWeight: 500,
            fontSize: "0.875rem",
            padding: "0.5rem 1rem",
            borderRadius: "var(--radius-md)",
            cursor: "pointer",
          }}
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!chosenOption || !outcomeRating || isPending}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.375rem",
            background:
              !chosenOption || !outcomeRating || isPending
                ? "var(--color-border-strong)"
                : "var(--color-success)",
            border: "none",
            color: "white",
            fontWeight: 700,
            fontSize: "0.875rem",
            padding: "0.5rem 1.25rem",
            borderRadius: "var(--radius-md)",
            cursor: !chosenOption || !outcomeRating || isPending ? "not-allowed" : "pointer",
            transition: "background 150ms",
          }}
        >
          {isPending ? (
            <>
              <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />
              Guardando…
            </>
          ) : (
            <>
              <CheckCircle2 size={14} />
              Cerrar caso
            </>
          )}
        </button>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
