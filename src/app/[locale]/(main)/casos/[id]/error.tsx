"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

export default function CaseError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("case");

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
        {t("errorTitle")}
      </h2>
      <p style={{ color: "var(--color-text-muted)" }}>
        {t("errorBody")}
      </p>
      {process.env.NODE_ENV !== "production" && (
        <pre style={{ fontSize: "0.75rem", color: "var(--color-error)", background: "var(--color-error-light)", padding: "0.75rem", borderRadius: "var(--radius-sm)", maxWidth: "600px", overflow: "auto", textAlign: "left" }}>
          {error.message}
        </pre>
      )}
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
          {t("errorRetry")}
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
          {t("errorViewCases")}
        </Link>
      </div>
    </div>
  );
}
