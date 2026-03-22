import Image from "next/image";
import { sql } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/navigation";
import { getInitials } from "@/lib/utils";
import type { CaseCategory } from "@/types";
import type { Metadata } from "next";

async function getTopAdvisors() {
  const rows = await sql`
    SELECT u.id, u.username, u.name, u.image_url,
           rep.advice_count, rep.expertise_tags, rep.advisory_style,
           ROUND(AVG(r.creator_rating)::numeric, 1) AS avg_rating,
           COUNT(r.creator_rating)::int AS rated_count
    FROM user_reputations rep
    JOIN users u ON u.id = rep.user_id
    LEFT JOIN responses r ON r.author_id = rep.user_id AND r.creator_rating IS NOT NULL
    WHERE rep.advice_count >= 1 AND u.username IS NOT NULL
    GROUP BY u.id, u.username, u.name, u.image_url, rep.advice_count, rep.expertise_tags, rep.advisory_style
    ORDER BY AVG(r.creator_rating) DESC NULLS LAST, rep.advice_count DESC
    LIMIT 20
  `;
  return rows;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("advisors");
  return { title: `${t("title")} – Between Us App` };
}

export default async function AsesoresPage() {
  const advisors = await getTopAdvisors();
  const t = await getTranslations("advisors");
  const tCat = await getTranslations("categories");

  return (
    <div style={{ padding: "2.5rem 0 5rem" }}>
      <div className="container-page">
        <div style={{ marginBottom: "2rem" }}>
          <h1
            style={{
              fontSize: "1.875rem",
              fontWeight: 800,
              color: "var(--color-text)",
              letterSpacing: "-0.03em",
              marginBottom: "0.5rem",
            }}
          >
            {t("title")}
          </h1>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.9375rem" }}>
            {t("subtitle")}
          </p>
        </div>

        {advisors.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "4rem",
              background: "var(--color-card)",
              borderRadius: "var(--radius-lg)",
              border: "1px dashed var(--color-border-strong)",
              color: "var(--color-text-muted)",
            }}
          >
            {t("empty")}
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: "1rem",
            }}
          >
            {advisors.map((advisor, i) => {
              const displayName = (advisor.name as string | null) ?? (advisor.username as string) ?? "Advisor";
              const expertiseTags = (advisor.expertise_tags as CaseCategory[]) ?? [];

              return (
                <Link
                  key={advisor.id as string}
                  href={`/perfil/${advisor.username}`}
                  style={{ textDecoration: "none" }}
                >
                  <div className="card card-hover" style={{ padding: "1.5rem" }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "1rem",
                        marginBottom: "1rem",
                      }}
                    >
                      {/* Rank */}
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: "50%",
                          background:
                            i === 0 ? "#FFD700" : i === 1 ? "#C0C0C0" : i === 2 ? "#CD7F32" : "var(--color-border)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: 800,
                          fontSize: "0.875rem",
                          color: i < 3 ? "white" : "var(--color-text-muted)",
                          flexShrink: 0,
                        }}
                      >
                        {i + 1}
                      </div>

                      {/* Avatar */}
                      {advisor.image_url ? (
                        <Image
                          src={advisor.image_url as string}
                          alt={displayName}
                          width={48}
                          height={48}
                          style={{ borderRadius: "50%", objectFit: "cover" }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 48,
                            height: 48,
                            borderRadius: "50%",
                            background: "var(--color-primary-light)",
                            color: "var(--color-primary)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: 800,
                            fontSize: "1.125rem",
                            flexShrink: 0,
                          }}
                        >
                          {getInitials(displayName)}
                        </div>
                      )}

                      <div>
                        <p style={{ fontWeight: 700, fontSize: "0.9375rem", color: "var(--color-text)" }}>
                          {displayName}
                        </p>
                        {advisor.username && (
                          <p style={{ fontSize: "0.75rem", color: "var(--color-text-faint)" }}>
                            @{advisor.username as string}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Stats */}
                    <div style={{ display: "flex", gap: "1rem", marginBottom: "0.875rem" }}>
                      <div style={{ textAlign: "center" }}>
                        <div
                          style={{
                            fontSize: "1.125rem",
                            fontWeight: 800,
                            color: (advisor.avg_rating as number) >= 4 ? "var(--color-success)" : "var(--color-text)",
                          }}
                        >
                          {advisor.avg_rating != null
                            ? `${advisor.avg_rating as number} ★`
                            : "—"}
                        </div>
                        <div style={{ fontSize: "0.6875rem", color: "var(--color-text-faint)" }}>{t("accuracy")}</div>
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: "1.125rem", fontWeight: 800, color: "var(--color-text)" }}>
                          {advisor.advice_count as number}
                        </div>
                        <div style={{ fontSize: "0.6875rem", color: "var(--color-text-faint)" }}>{t("advices")}</div>
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: "1.125rem", fontWeight: 800, color: "var(--color-text)" }}>
                          {advisor.rated_count as number}
                        </div>
                        <div style={{ fontSize: "0.6875rem", color: "var(--color-text-faint)" }}>{t("outcomes")}</div>
                      </div>
                    </div>

                    {/* Expertise tags */}
                    {expertiseTags.length > 0 && (
                      <div style={{ display: "flex", gap: "0.375rem", flexWrap: "wrap" }}>
                        {expertiseTags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            style={{
                              fontSize: "0.6875rem",
                              fontWeight: 600,
                              padding: "0.2rem 0.5rem",
                              borderRadius: "999px",
                              background: "var(--color-primary-light)",
                              color: "var(--color-primary)",
                            }}
                          >
                            {tCat(tag)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
