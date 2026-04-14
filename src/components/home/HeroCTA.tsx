"use client";

import { Link } from "@/lib/navigation";
import { PlusCircle } from "lucide-react";
import { useTranslations } from "next-intl";

export function HeroCTA() {
    const t = useTranslations("home");

    return (
        <div style={{ display: "flex", gap: "0.875rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link
                href="/casos/nuevo"
                style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    background: "var(--color-primary)",
                    color: "white",
                    fontWeight: 700,
                    fontSize: "1rem",
                    padding: "0.75rem 1.75rem",
                    borderRadius: "var(--radius-md)",
                    textDecoration: "none",
                }}
            >
                <PlusCircle size={18} />
                {t("ctaShare")}
            </Link>
            <Link
                href="/casos"
                style={{
                    display: "inline-flex",
                    alignItems: "center",
                    background: "white",
                    color: "var(--color-text)",
                    fontWeight: 600,
                    fontSize: "1rem",
                    padding: "0.75rem 1.75rem",
                    borderRadius: "var(--radius-md)",
                    textDecoration: "none",
                    border: "1px solid var(--color-border-strong)",
                }}
            >
                {t("ctaExplore")}
            </Link>
        </div>
    );
}
