import Link from "next/link";

export default function CaseNotFound() {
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
      <h1
        style={{
          fontSize: "1.5rem",
          fontWeight: 800,
          color: "var(--color-text)",
        }}
      >
        Este caso no existe
      </h1>
      <p style={{ color: "var(--color-text-muted)" }}>
        El caso puede haber sido eliminado o archivado.
      </p>
      <Link
        href="/casos"
        style={{
          background: "var(--color-primary)",
          color: "white",
          fontWeight: 600,
          padding: "0.5rem 1.25rem",
          borderRadius: "var(--radius-md)",
          textDecoration: "none",
          fontSize: "0.875rem",
        }}
      >
        Ver todos los casos
      </Link>
    </div>
  );
}
