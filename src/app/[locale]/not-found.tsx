import Link from "next/link";
import { Heart } from "lucide-react";

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--color-surface)",
        textAlign: "center",
        padding: "2rem",
        flexDirection: "column",
        gap: "1.5rem",
      }}
    >
      <div
        style={{
          background: "var(--color-primary-light)",
          borderRadius: "50%",
          padding: "1.25rem",
        }}
      >
        <Heart size={40} color="var(--color-primary)" />
      </div>
      <div>
        <h1
          style={{
            fontSize: "2rem",
            fontWeight: 800,
            color: "var(--color-text)",
            letterSpacing: "-0.03em",
            marginBottom: "0.5rem",
          }}
        >
          Página no encontrada
        </h1>
        <p style={{ color: "var(--color-text-muted)" }}>
          El caso o página que buscas no existe.
        </p>
      </div>
      <Link
        href="/"
        style={{
          background: "var(--color-primary)",
          color: "white",
          fontWeight: 600,
          padding: "0.625rem 1.5rem",
          borderRadius: "var(--radius-md)",
          textDecoration: "none",
        }}
      >
        Volver al inicio
      </Link>
    </div>
  );
}
