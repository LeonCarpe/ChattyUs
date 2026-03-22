"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ChevronRight, ChevronLeft, Eye, EyeOff, Loader2, Check } from "lucide-react";
import { createCase } from "@/lib/actions/cases";
import { CATEGORY_LABELS, RELATIONSHIP_LABELS } from "@/types";
import type { CaseCategory, RelationshipType } from "@/types";

// ─── Form schema ──────────────────────────────

const wizardSchema = z.object({
  title: z.string().min(10, "Mínimo 10 caracteres").max(120, "Máximo 120 caracteres"),
  context: z.string().min(100, "Mínimo 100 caracteres").max(3000),
  category: z.enum([
    "COMMUNICATION", "JEALOUSY", "TRUST", "BREAKUP",
    "INFIDELITY", "DISTANCE", "FAMILY", "INTIMACY", "OTHER",
  ] as [CaseCategory, ...CaseCategory[]]),
  relationshipType: z.enum([
    "DATING", "LONG_TERM", "MARRIED", "SEPARATED", "OTHER",
  ] as [RelationshipType, ...RelationshipType[]]),
  duration: z.string().max(60).optional(),
  optionA: z.string().min(5, "Mínimo 5 caracteres").max(200),
  optionB: z.string().min(5, "Mínimo 5 caracteres").max(200),
  optionC: z.string().max(200).optional(),
  isAnonymous: z.boolean().default(false),
});

type WizardFormData = z.infer<typeof wizardSchema>;

const STEPS = [
  { id: 1, title: "Contexto", desc: "¿Qué tipo de situación es?" },
  { id: 2, title: "Tu historia", desc: "Cuéntanos qué pasó" },
  { id: 3, title: "Las opciones", desc: "¿Qué estás considerando?" },
  { id: 4, title: "Revisar", desc: "Confirma antes de publicar" },
];

const CATEGORIES = Object.entries(CATEGORY_LABELS) as [CaseCategory, string][];
const RELATIONSHIPS = Object.entries(RELATIONSHIP_LABELS) as [RelationshipType, string][];

// ─── Component ────────────────────────────────

export function CaseWizard() {
  const [step, setStep] = useState(1);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    formState: { errors },
  } = useForm<WizardFormData>({
    resolver: zodResolver(wizardSchema),
    defaultValues: {
      isAnonymous: false,
    },
  });

  const watched = watch();

  const goNext = async () => {
    const fieldsToValidate: (keyof WizardFormData)[][] = [
      ["title", "category", "relationshipType"],
      ["context"],
      ["optionA", "optionB"],
      [],
    ];
    const valid = await trigger(fieldsToValidate[step - 1] ?? []);
    if (valid) setStep((s) => Math.min(s + 1, 4));
  };

  const onSubmit = (data: WizardFormData) => {
    setError(null);
    startTransition(async () => {
      try {
        await createCase(data);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Error al publicar el caso");
      }
    });
  };

  return (
    <div>
      {/* Progress stepper */}
      <div
        style={{
          display: "flex",
          gap: "0",
          marginBottom: "2.5rem",
          position: "relative",
        }}
      >
        {STEPS.map((s, i) => (
          <div
            key={s.id}
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "0.375rem",
              position: "relative",
            }}
          >
            {/* Connector line */}
            {i > 0 && (
              <div
                style={{
                  position: "absolute",
                  left: "-50%",
                  top: "14px",
                  width: "100%",
                  height: "2px",
                  background:
                    step > i
                      ? "var(--color-primary)"
                      : "var(--color-border-strong)",
                  zIndex: 0,
                  transition: "background 300ms",
                }}
              />
            )}
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background:
                  step > s.id
                    ? "var(--color-primary)"
                    : step === s.id
                      ? "var(--color-primary)"
                      : "var(--color-border-strong)",
                color: step >= s.id ? "white" : "var(--color-text-faint)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: "0.75rem",
                position: "relative",
                zIndex: 1,
                transition: "background 300ms",
                flexShrink: 0,
              }}
            >
              {step > s.id ? <Check size={14} /> : s.id}
            </div>
            <span
              style={{
                fontSize: "0.6875rem",
                fontWeight: step === s.id ? 700 : 400,
                color:
                  step === s.id
                    ? "var(--color-primary)"
                    : "var(--color-text-faint)",
                textAlign: "center",
                display: step === s.id ? "block" : "none",
              }}
            >
              {s.title}
            </span>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div
          className="card animate-fade-in"
          style={{ padding: "1.75rem", marginBottom: "1.25rem" }}
        >
          {/* STEP 1: Context */}
          {step === 1 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <StepHeader
                title="Describe tu situación"
                desc="Cuéntanos brevemente de qué se trata y qué tipo de relación está involucrada."
              />

              <Field label="Título (resumen en una línea)" error={errors.title?.message}>
                <input
                  {...register("title")}
                  placeholder="Ej: ¿Debo hablar con mi pareja sobre su distancia emocional?"
                  style={inputStyle}
                />
                <CharCount current={watched.title?.length ?? 0} max={120} />
              </Field>

              <div
                style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}
              >
                <Field label="Categoría" error={errors.category?.message}>
                  <select {...register("category")} style={selectStyle}>
                    <option value="">Selecciona…</option>
                    {CATEGORIES.map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Tipo de relación" error={errors.relationshipType?.message}>
                  <select {...register("relationshipType")} style={selectStyle}>
                    <option value="">Selecciona…</option>
                    {RELATIONSHIPS.map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label="Duración de la relación (opcional)" error={undefined}>
                <input
                  {...register("duration")}
                  placeholder="Ej: 2 años, 6 meses…"
                  style={inputStyle}
                />
              </Field>
            </div>
          )}

          {/* STEP 2: Context narrative */}
          {step === 2 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <StepHeader
                title="Cuéntanos qué pasó"
                desc="Sé específico/a y enfócate en los hechos. Evita el desahogo; la comunidad necesita entender la situación claramente."
              />

              <Field
                label="Contexto (mínimo 100 caracteres)"
                error={errors.context?.message}
                hint="Incluye el fondo de la situación, cuándo ocurrió y cómo te sientes al respecto."
              >
                <textarea
                  {...register("context")}
                  rows={8}
                  placeholder="Llevamos 2 años juntos. En los últimos 3 meses he notado que…"
                  style={{ ...inputStyle, resize: "vertical", minHeight: "180px" }}
                />
                <CharCount current={watched.context?.length ?? 0} max={3000} min={100} />
              </Field>
            </div>
          )}

          {/* STEP 3: Options */}
          {step === 3 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <StepHeader
                title="¿Qué opciones estás considerando?"
                desc="Define al menos dos opciones concretas. La comunidad elegirá cuál recomienda y explicará por qué."
              />

              <Field
                label="Opción A"
                error={errors.optionA?.message}
                hint="Sé específico/a"
              >
                <input
                  {...register("optionA")}
                  placeholder="Ej: Hablar directamente y pedir una conversación sincera"
                  style={inputStyle}
                />
              </Field>

              <Field label="Opción B" error={errors.optionB?.message}>
                <input
                  {...register("optionB")}
                  placeholder="Ej: Esperar dos semanas más y observar si cambia"
                  style={inputStyle}
                />
              </Field>

              <Field
                label="Opción C (opcional)"
                error={errors.optionC?.message}
              >
                <input
                  {...register("optionC")}
                  placeholder="Ej: Escribirle una carta en lugar de hablar en persona"
                  style={inputStyle}
                />
              </Field>
            </div>
          )}

          {/* STEP 4: Preview + anonymous */}
          {step === 4 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <StepHeader
                title="Revisa tu caso"
                desc="Asegúrate de que todo esté correcto antes de publicar."
              />

              {/* Preview */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.875rem",
                  padding: "1.25rem",
                  background: "var(--color-surface)",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--color-border)",
                }}
              >
                <PreviewRow label="Título" value={watched.title} />
                <PreviewRow
                  label="Categoría"
                  value={watched.category ? CATEGORY_LABELS[watched.category] : "—"}
                />
                <PreviewRow
                  label="Relación"
                  value={
                    watched.relationshipType
                      ? RELATIONSHIP_LABELS[watched.relationshipType]
                      : "—"
                  }
                />
                {watched.duration && (
                  <PreviewRow label="Duración" value={watched.duration} />
                )}
                <PreviewRow
                  label="Contexto"
                  value={`${(watched.context ?? "").slice(0, 120)}${(watched.context?.length ?? 0) > 120 ? "…" : ""}`}
                />
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.375rem",
                    paddingTop: "0.75rem",
                    borderTop: "1px solid var(--color-border)",
                  }}
                >
                  {[
                    { k: "A", t: watched.optionA },
                    { k: "B", t: watched.optionB },
                    ...(watched.optionC ? [{ k: "C", t: watched.optionC }] : []),
                  ].map(({ k, t }) => (
                    <div
                      key={k}
                      style={{
                        display: "flex",
                        gap: "0.625rem",
                        fontSize: "0.875rem",
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 700,
                          color: "var(--color-primary)",
                          minWidth: "1.25rem",
                        }}
                      >
                        {k}
                      </span>
                      <span style={{ color: "var(--color-text-muted)" }}>{t}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Anonymous toggle */}
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.875rem",
                  cursor: "pointer",
                  padding: "1rem",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--color-border)",
                  background: watched.isAnonymous
                    ? "var(--color-primary-light)"
                    : "var(--color-card)",
                  transition: "all 150ms",
                }}
              >
                <input
                  {...register("isAnonymous")}
                  type="checkbox"
                  style={{ display: "none" }}
                />
                <div
                  style={{
                    flexShrink: 0,
                    color: watched.isAnonymous
                      ? "var(--color-primary)"
                      : "var(--color-text-faint)",
                  }}
                >
                  {watched.isAnonymous ? <EyeOff size={20} /> : <Eye size={20} />}
                </div>
                <div>
                  <p
                    style={{
                      fontWeight: 600,
                      fontSize: "0.9375rem",
                      color: "var(--color-text)",
                    }}
                  >
                    {watched.isAnonymous
                      ? "Publicar de forma anónima"
                      : "Publicar con mi nombre"}
                  </p>
                  <p
                    style={{
                      fontSize: "0.8125rem",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    {watched.isAnonymous
                      ? "Tu identidad no será visible para la comunidad"
                      : "La comunidad verá tu perfil junto al caso"}
                  </p>
                </div>
              </label>

              {error && (
                <div
                  style={{
                    padding: "0.875rem 1rem",
                    background: "var(--color-error-light)",
                    border: "1px solid var(--color-error)",
                    borderRadius: "var(--radius-md)",
                    fontSize: "0.875rem",
                    color: "var(--color-error)",
                  }}
                >
                  {error}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Navigation buttons */}
        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "space-between" }}>
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.375rem",
                background: "var(--color-card)",
                border: "1px solid var(--color-border-strong)",
                color: "var(--color-text)",
                fontWeight: 600,
                fontSize: "0.9375rem",
                padding: "0.75rem 1.25rem",
                borderRadius: "var(--radius-md)",
                cursor: "pointer",
              }}
            >
              <ChevronLeft size={16} />
              Atrás
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={goNext}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.375rem",
                background: "var(--color-primary)",
                border: "none",
                color: "white",
                fontWeight: 700,
                fontSize: "0.9375rem",
                padding: "0.75rem 1.5rem",
                borderRadius: "var(--radius-md)",
                cursor: "pointer",
              }}
            >
              Siguiente
              <ChevronRight size={16} />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isPending}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                background: isPending ? "var(--color-border-strong)" : "var(--color-primary)",
                border: "none",
                color: "white",
                fontWeight: 700,
                fontSize: "0.9375rem",
                padding: "0.75rem 1.75rem",
                borderRadius: "var(--radius-md)",
                cursor: isPending ? "not-allowed" : "pointer",
                transition: "background 150ms",
              }}
            >
              {isPending ? (
                <>
                  <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />
                  Publicando…
                </>
              ) : (
                <>
                  <Check size={16} />
                  Publicar caso
                </>
              )}
            </button>
          )}
        </div>
      </form>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.625rem 0.875rem",
  background: "var(--color-surface)",
  border: "1px solid var(--color-border-strong)",
  borderRadius: "var(--radius-sm)",
  fontSize: "0.9375rem",
  color: "var(--color-text)",
  fontFamily: "var(--font-sans)",
  outline: "none",
  transition: "border-color 150ms",
};

const selectStyle: React.CSSProperties = {
  ...inputStyle,
  cursor: "pointer",
  appearance: "none",
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b6570' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 0.75rem center",
  paddingRight: "2.25rem",
};

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
      <label
        style={{
          fontSize: "0.875rem",
          fontWeight: 600,
          color: "var(--color-text)",
        }}
      >
        {label}
      </label>
      {hint && (
        <span style={{ fontSize: "0.8125rem", color: "var(--color-text-faint)" }}>
          {hint}
        </span>
      )}
      {children}
      {error && (
        <span style={{ fontSize: "0.8125rem", color: "var(--color-error)" }}>
          {error}
        </span>
      )}
    </div>
  );
}

function CharCount({
  current,
  max,
  min,
}: {
  current: number;
  max: number;
  min?: number;
}) {
  const tooShort = min !== undefined && current < min;
  const tooLong = current > max;
  return (
    <div
      style={{
        fontSize: "0.75rem",
        textAlign: "right",
        color: tooLong
          ? "var(--color-error)"
          : tooShort
            ? "var(--color-warning)"
            : "var(--color-text-faint)",
      }}
    >
      {current}/{max}
    </div>
  );
}

function StepHeader({ title, desc }: { title: string; desc: string }) {
  return (
    <div style={{ marginBottom: "0.5rem" }}>
      <h2
        style={{
          fontSize: "1.125rem",
          fontWeight: 800,
          color: "var(--color-text)",
          letterSpacing: "-0.02em",
          marginBottom: "0.375rem",
        }}
      >
        {title}
      </h2>
      <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>{desc}</p>
    </div>
  );
}

function PreviewRow({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div style={{ display: "flex", gap: "0.75rem", fontSize: "0.875rem" }}>
      <span style={{ fontWeight: 600, color: "var(--color-text-muted)", minWidth: "80px" }}>
        {label}
      </span>
      <span style={{ color: "var(--color-text)", flex: 1 }}>{value}</span>
    </div>
  );
}
