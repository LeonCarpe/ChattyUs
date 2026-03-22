"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function CaseError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      style={{
        padding: "5rem 2rem",
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "1.25rem",
      }}
    >
      <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--color-text)" }}>
        Algo salió mal
      </h2>
      <p style={{ color: "var(--color-text-muted)" }}>
        No pudimos cargar este caso. Por favor, inténtalo de nuevo.
      </p>
      <div style={{ display: "flex", gap: "0.75rem" }}>
        <button
          onClick={reset}
          style={{
            background: "var(--color-primary)",
            color: "white",
            fontWeight: 600,
            padding: "0.5rem 1.25rem",
            borderRadius: "var(--radius-md)",
            border: "none",
            cursor: "pointer",
            fontSize: "0.875rem",
          }}
        >
          Intentar de nuevo
        </button>
        <Link
          href="/casos"
          style={{
            background: "transparent",
            color: "var(--color-text-muted)",
            fontWeight: 500,
            padding: "0.5rem 1.25rem",
            borderRadius: "var(--radius-md)",
            textDecoration: "none",
            border: "1px solid var(--color-border-strong)",
            fontSize: "0.875rem",
          }}
        >
          Ver casos
        </Link>
      </div>
    </div>
  );
}
