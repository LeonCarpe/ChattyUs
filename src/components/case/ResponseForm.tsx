"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Send } from "lucide-react";
import { submitResponse } from "@/lib/actions/responses";

const responseSchema = z.object({
  reasoning: z.string().min(80, "El consejo debe tener mínimo 80 caracteres").max(2000),
  pastExperience: z.string().max(1000).optional(),
});

type ResponseFormData = z.infer<typeof responseSchema>;

export function ResponseForm({ caseId }: { caseId: string }) {
  const [isPending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResponseFormData>({ resolver: zodResolver(responseSchema) });

  const watched = watch();

  const onSubmit = (data: ResponseFormData) => {
    setServerError(null);
    startTransition(async () => {
      try {
        await submitResponse({ caseId, ...data });
        setSubmitted(true);
      } catch (e) {
        setServerError(e instanceof Error ? e.message : "Error al enviar el consejo");
      }
    });
  };

  if (submitted) {
    return (
      <div style={{ textAlign: "center", padding: "2rem", background: "var(--color-success-light)", borderRadius: "var(--radius-md)", border: "1px solid var(--color-success)" }}>
        <p style={{ fontWeight: 700, fontSize: "1rem", color: "var(--color-success)", marginBottom: "0.375rem" }}>✓ Consejo enviado</p>
        <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>Gracias por tu aportación. Tu consejo ha sido añadido al caso.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <div>
        <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 600, color: "var(--color-text)", marginBottom: "0.375rem" }}>
          Tu consejo
        </label>
        <p style={{ fontSize: "0.8125rem", color: "var(--color-text-faint)", marginBottom: "0.5rem" }}>
          Comparte tu perspectiva y lo que harías en esta situación. Sé honesto/a y empático/a (mín. 80 caracteres).
        </p>
        <textarea
          {...register("reasoning")}
          rows={5}
          placeholder="En mi opinión, lo que haría en esta situación es…"
          style={{ width: "100%", padding: "0.75rem", background: "var(--color-surface)", border: `1px solid ${errors.reasoning ? "var(--color-error)" : "var(--color-border-strong)"}`, borderRadius: "var(--radius-sm)", fontSize: "0.9375rem", color: "var(--color-text)", fontFamily: "var(--font-sans)", resize: "vertical", minHeight: "120px", outline: "none" }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.25rem" }}>
          {errors.reasoning ? (
            <span style={{ fontSize: "0.8125rem", color: "var(--color-error)" }}>{errors.reasoning.message}</span>
          ) : <span />}
          <span style={{ fontSize: "0.75rem", color: (watched.reasoning?.length ?? 0) < 80 ? "var(--color-warning)" : "var(--color-text-faint)" }}>
            {watched.reasoning?.length ?? 0}/2000
          </span>
        </div>
      </div>

      <div>
        <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 600, color: "var(--color-text)", marginBottom: "0.375rem" }}>
          ¿Has vivido algo similar? <span style={{ fontWeight: 400, color: "var(--color-text-faint)" }}>(opcional)</span>
        </label>
        <textarea
          {...register("pastExperience")}
          rows={3}
          placeholder="En mi caso, también me pasó que…"
          style={{ width: "100%", padding: "0.75rem", background: "var(--color-surface)", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-sm)", fontSize: "0.9375rem", color: "var(--color-text)", fontFamily: "var(--font-sans)", resize: "vertical", outline: "none" }}
        />
      </div>

      {serverError && (
        <div style={{ padding: "0.75rem", background: "var(--color-error-light)", border: "1px solid var(--color-error)", borderRadius: "var(--radius-sm)", fontSize: "0.875rem", color: "var(--color-error)" }}>
          {serverError}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", background: isPending ? "var(--color-border-strong)" : "var(--color-primary)", border: "none", color: "white", fontWeight: 700, fontSize: "0.9375rem", padding: "0.75rem 1.5rem", borderRadius: "var(--radius-md)", cursor: isPending ? "not-allowed" : "pointer", transition: "background 150ms", alignSelf: "flex-end" }}
      >
        {isPending ? (
          <><Loader2 size={15} style={{ animation: "spin 1s linear infinite" }} />Enviando…</>
        ) : (
          <><Send size={15} />Enviar consejo</>
        )}
      </button>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </form>
  );
}
