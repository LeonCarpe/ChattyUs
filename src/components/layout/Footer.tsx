'use client'

import { Link } from "@/lib/navigation";
import { useTranslations } from "next-intl";
import { Heart } from "lucide-react";

export function Footer() {
  const t = useTranslations("nav");

  return (
    <footer
      style={{
        borderTop: "1px solid var(--color-border)",
        marginTop: "auto",
        padding: "2rem 0",
        background: "var(--color-card)",
      }}
    >
      <div className="container-page">
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "0.75rem",
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.375rem",
              color: "var(--color-text-muted)",
              fontSize: "0.875rem",
            }}
          >
            <Heart size={14} color="var(--color-primary)" fill="var(--color-primary)" />
            <span>Between Us App</span>
          </div>

          <nav
            style={{
              display: "flex",
              gap: "1.25rem",
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {[
              { href: "/casos", label: t("cases") },
              { href: "/casos/nuevo", label: t("newCase") },
              { href: "/asesores", label: t("advisors") },
            ].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                style={{
                  fontSize: "0.8125rem",
                  color: "var(--color-text-faint)",
                  textDecoration: "none",
                  transition: "color 150ms",
                }}
              >
                {label}
              </Link>
            ))}
          </nav>

          <p
            style={{
              fontSize: "0.75rem",
              color: "var(--color-text-faint)",
              marginTop: "0.25rem",
            }}
          >
            © {new Date().getFullYear()} Between Us App
          </p>
        </div>
      </div>
    </footer>
  );
}
