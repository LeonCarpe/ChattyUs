import { notFound } from "next/navigation";
import Image from "next/image";
import { TrendingUp, MessageSquare, Star, Award, FileText } from "lucide-react";
import { getUserByUsername } from "@/lib/actions/users";
import { sql } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/navigation";
import { timeAgo, getInitials, formatSuccessRate } from "@/lib/utils";
import type { Metadata } from "next";
import type { CaseCategory } from "@/types";

interface Props {
  params: Promise<{ locale: string; username: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const user = await getUserByUsername(username);
  if (!user) return { title: "Profile not found" };
  return {
    title: `${(user.name as string | null) ?? user.username} – Between Us App`,
  };
}

export default async function PerfilPage({ params }: Props) {
  const { locale, username } = await params;
  const user = await getUserByUsername(username);
  if (!user) notFound();

  const t    = await getTranslations("profile");
  const tCat = await getTranslations("categories");

  const recentResponses = await sql`
    SELECT r.id, r.chosen_option, r.reasoning, r.creator_rating, r.created_at,
           c.id AS case_id, c.title AS case_title, c.category AS case_category, c.status AS case_status,
           o.outcome_rating, o.chosen_option AS outcome_option
    FROM responses r
    JOIN cases c ON c.id = r.case_id
    LEFT JOIN outcomes o ON o.case_id = c.id
    WHERE r.author_id = ${user.id as string}
    ORDER BY r.created_at DESC
    LIMIT 8
  `;

  const displayName = (user.name as string | null) ?? (user.username as string) ?? "User";
  const rep = user.advice_count != null ? user : null;

  const styleLabel =
    rep?.advisory_style === "DIRECT"     ? t("styleDirect") :
    rep?.advisory_style === "EMPATHETIC" ? t("styleEmpathetic") :
    rep?.advisory_style === "ANALYTICAL" ? t("styleAnalytical") : null;

  return (
    <div style={{ padding: "2.5rem 0 5rem" }}>
      <div className="container-page">
        <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: "1.75rem", alignItems: "start" }} className="profile-grid">
          {/* Sidebar */}
          <aside style={{ display: "flex", flexDirection: "column", gap: "1rem", position: "sticky", top: "5rem" }}>
            {/* Profile card */}
            <div className="card" style={{ padding: "1.75rem", textAlign: "center" }}>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: "1rem" }}>
                {user.image_url ? (
                  <Image src={user.image_url as string} alt={displayName} width={80} height={80} style={{ borderRadius: "50%", objectFit: "cover" }} />
                ) : (
                  <div style={{ width: 80, height: 80, borderRadius: "50%", background: "var(--color-primary-light)", color: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "1.75rem" }}>
                    {getInitials(displayName)}
                  </div>
                )}
              </div>

              <h1 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.02em", marginBottom: "0.25rem" }}>
                {displayName}
              </h1>
              {user.username && (
                <p style={{ fontSize: "0.875rem", color: "var(--color-text-faint)", marginBottom: "0.75rem" }}>
                  @{user.username as string}
                </p>
              )}
              {user.bio && (
                <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginBottom: "1rem" }}>
                  {user.bio as string}
                </p>
              )}

              {/* Expertise tags */}
              {rep && (rep.expertise_tags as CaseCategory[])?.length > 0 && (
                <div style={{ display: "flex", gap: "0.375rem", flexWrap: "wrap", justifyContent: "center" }}>
                  {(rep.expertise_tags as CaseCategory[]).map((tag) => (
                    <span key={tag} style={{ fontSize: "0.75rem", fontWeight: 600, padding: "0.2rem 0.5rem", borderRadius: "999px", background: "var(--color-primary-light)", color: "var(--color-primary)" }}>
                      {tCat(tag)}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Stats card */}
            {rep && (rep.total_outcomes as number) != null && (
              <div className="card" style={{ padding: "1.25rem" }}>
                <h3 style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "1rem" }}>
                  {t("statsTitle")}
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
                  <StatRow icon={MessageSquare} label={t("advicesGiven")} value={(rep.advice_count as number).toString()} />
                  <StatRow icon={TrendingUp} label={t("successRate")} value={(rep.total_outcomes as number) > 0 ? formatSuccessRate(rep.success_rate as number) : "—"} highlight={(rep.success_rate as number) >= 0.7} />
                  <StatRow icon={Award} label={t("positiveOutcomes")} value={`${rep.positive_outcomes as number} / ${rep.total_outcomes as number}`} />
                  <StatRow icon={FileText} label={t("casesPublished")} value={(user.case_count as number).toString()} />
                </div>
                {styleLabel && (
                  <div style={{ marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid var(--color-border)", fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
                    {t("styleLabel")}:{" "}
                    <strong style={{ color: "var(--color-text)" }}>{styleLabel}</strong>
                  </div>
                )}
              </div>
            )}
          </aside>

          {/* Main content */}
          <main style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <h2 style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--color-text)", letterSpacing: "-0.02em" }}>
              {t("recentAdvices")}
            </h2>

            {recentResponses.length === 0 ? (
              <div className="card" style={{ padding: "2.5rem", textAlign: "center", color: "var(--color-text-muted)" }}>
                {t("noAdvices")}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
                {recentResponses.map((response) => {
                  const caseResolved = response.case_status === "RESOLVED";
                  const aligned = response.outcome_option === response.chosen_option;

                  return (
                    <Link key={response.id as string} href={`/casos/${response.case_id}`} style={{ textDecoration: "none" }}>
                      <div className="card card-hover" style={{ padding: "1.25rem" }}>
                        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.625rem", alignItems: "center", flexWrap: "wrap" }}>
                          <span style={{ fontSize: "0.75rem", fontWeight: 600, padding: "0.2rem 0.5rem", borderRadius: "999px", background: "var(--color-primary-light)", color: "var(--color-primary)" }}>
                            {tCat(response.case_category as CaseCategory)}
                          </span>
                          <span style={{ fontSize: "0.75rem", fontWeight: 700, padding: "0.2rem 0.5rem", borderRadius: "999px", background: "var(--color-border)", color: "var(--color-text-muted)" }}>
                            {t("optionChosen", { option: response.chosen_option as string })}
                          </span>
                          {caseResolved && response.outcome_option && (
                            <span style={{ fontSize: "0.75rem", fontWeight: 600, padding: "0.2rem 0.5rem", borderRadius: "999px", background: aligned ? "var(--color-success-light)" : "var(--color-border)", color: aligned ? "var(--color-success)" : "var(--color-text-faint)" }}>
                              {aligned ? t("hit") : t("miss")}
                            </span>
                          )}
                          <span style={{ marginLeft: "auto", fontSize: "0.75rem", color: "var(--color-text-faint)" }}>
                            {timeAgo(response.created_at as string, locale)}
                          </span>
                        </div>

                        <p style={{ fontSize: "0.9375rem", fontWeight: 600, color: "var(--color-text)", marginBottom: "0.5rem" }}>
                          {response.case_title as string}
                        </p>
                        <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", lineHeight: 1.6, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                          {response.reasoning as string}
                        </p>

                        {response.creator_rating && (
                          <div style={{ marginTop: "0.75rem", display: "flex", alignItems: "center", gap: "0.25rem", fontSize: "0.75rem", color: "var(--color-warning)" }}>
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} size={12} fill={i < Math.round(response.creator_rating as number) ? "currentColor" : "none"} />
                            ))}
                            <span style={{ color: "var(--color-text-faint)", marginLeft: "0.25rem" }}>
                              {(response.creator_rating as number).toFixed(1)}
                            </span>
                          </div>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .profile-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}

function StatRow({ icon: Icon, label, value, highlight = false }: { icon: React.ElementType; label: string; value: string; highlight?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
      <Icon size={15} style={{ color: "var(--color-text-faint)", flexShrink: 0 }} />
      <span style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", flex: 1 }}>{label}</span>
      <span style={{ fontSize: "0.875rem", fontWeight: 700, color: highlight ? "var(--color-success)" : "var(--color-text)" }}>{value}</span>
    </div>
  );
}
