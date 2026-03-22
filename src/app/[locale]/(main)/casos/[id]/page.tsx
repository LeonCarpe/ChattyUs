import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Link } from "@/lib/navigation";
import Image from "next/image";
import { Clock, Users, CheckCircle2, AlertCircle } from "lucide-react";
import { getCaseById } from "@/lib/actions/cases";
import { getCurrentUser } from "@/lib/actions/users";
import { ResponseList } from "@/components/case/ResponseList";
import { ResponseForm } from "@/components/case/ResponseForm";
import { OutcomeForm } from "@/components/case/OutcomeForm";
import { BookmarkButton } from "@/components/case/BookmarkButton";
import { getTranslations } from "next-intl/server";
import { timeAgo, getInitials, getSpotsLeft } from "@/lib/utils";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const caso = await getCaseById(id);
  if (!caso) return { title: "Case not found" };
  return {
    title: `${caso.title} – Between Us App`,
    description: caso.context.slice(0, 160),
  };
}

export default async function CasoPage({ params }: Props) {
  const { locale, id } = await params;
  const [caso, session] = await Promise.all([getCaseById(id), getServerSession(authOptions)]);

  if (!caso) notFound();

  let currentUser: any = null;
  if (session?.user?.id) {
    currentUser = await getCurrentUser();
  }

  const t       = await getTranslations("case");
  const tCommon = await getTranslations("common");
  const tCat    = await getTranslations("categories");
  const tRel    = await getTranslations("relationships");
  const tOut    = await getTranslations("outcomes");

  const userId       = session?.user?.id;
  const isAuthor     = currentUser?.id === caso.author_id;
  const hasResponded = caso.responses.some((r: any) => r.author_id === currentUser?.id);
  const isFull       = caso.response_count >= caso.response_cap;
  const spotsLeft    = getSpotsLeft(caso.response_cap, caso.response_count);
  const isResolved   = caso.status === "RESOLVED";

  const displayName = caso.is_anonymous
    ? tCommon("anonymous")
    : (caso.author?.name ?? caso.author?.username ?? "User");

  const statusLabels: Record<string, string> = {
    OPEN:     t("statusOpen"),
    RESOLVED: t("statusResolved"),
    ARCHIVED: t("statusArchived"),
  };

  return (
    <div style={{ padding: "2.5rem 0 5rem" }}>
      <div className="container-page" style={{ maxWidth: "840px", marginInline: "auto" }}>
        {/* Breadcrumb */}
        <nav style={{ display: "flex", gap: "0.375rem", alignItems: "center", fontSize: "0.8125rem", color: "var(--color-text-muted)", marginBottom: "1.5rem" }}>
          <Link href="/casos" style={{ color: "var(--color-text-muted)", textDecoration: "none" }}>{t("breadcrumbCases")}</Link>
          <span>/</span>
          <span style={{ color: "var(--color-text-faint)" }}>{tCat(caso.category)}</span>
        </nav>

        {/* Case header */}
        <div className="card" style={{ padding: "1.75rem", marginBottom: "1.25rem" }}>
          <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", flexWrap: "wrap" }}>
            <StatusBadge status={caso.status} label={statusLabels[caso.status] ?? caso.status} />
            <span style={{ fontSize: "0.75rem", fontWeight: 600, padding: "0.25rem 0.625rem", borderRadius: "999px", background: "var(--color-primary-light)", color: "var(--color-primary)" }}>
              {tCat(caso.category)}
            </span>
            <span style={{ fontSize: "0.75rem", fontWeight: 500, padding: "0.25rem 0.625rem", borderRadius: "999px", background: "var(--color-border)", color: "var(--color-text-muted)" }}>
              {tRel(caso.relationship_type)}
              {caso.duration ? ` · ${caso.duration}` : ""}
            </span>
          </div>

          <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.03em", marginBottom: "1.125rem", lineHeight: 1.3 }}>
            {caso.title}
          </h1>

          <p style={{ color: "var(--color-text-muted)", lineHeight: 1.75, fontSize: "0.9375rem", marginBottom: "1.5rem" }}>
            {caso.context}
          </p>

          {/* Options */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem", marginBottom: "1.5rem" }}>
            <h3 style={{ fontSize: "0.8125rem", fontWeight: 700, color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.25rem" }}>
              {t("options")}
            </h3>
            {[
              { key: "A", text: caso.option_a },
              { key: "B", text: caso.option_b },
              ...(caso.option_c ? [{ key: "C", text: caso.option_c }] : []),
            ].map(({ key, text }) => {
              const chosenByOutcome = caso.outcome?.chosen_option === key;
              return (
                <div key={key} style={{ display: "flex", gap: "0.75rem", padding: "0.875rem 1rem", borderRadius: "var(--radius-md)", border: `1px solid ${chosenByOutcome ? "var(--color-success)" : "var(--color-border)"}`, background: chosenByOutcome ? "var(--color-success-light)" : "var(--color-surface)", alignItems: "flex-start" }}>
                  <span style={{ fontWeight: 700, fontSize: "0.875rem", color: chosenByOutcome ? "var(--color-success)" : "var(--color-primary)", minWidth: "1.5rem" }}>{key}</span>
                  <span style={{ fontSize: "0.9375rem", color: "var(--color-text)", lineHeight: 1.5 }}>{text}</span>
                  {chosenByOutcome && <CheckCircle2 size={16} style={{ color: "var(--color-success)", marginLeft: "auto", flexShrink: 0 }} />}
                </div>
              );
            })}
          </div>

          {/* Footer meta */}
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", justifyContent: "space-between", flexWrap: "wrap", paddingTop: "1rem", borderTop: "1px solid var(--color-border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.875rem", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Avatar src={caso.is_anonymous ? null : caso.author?.image_url} name={displayName} size={28} />
                <span style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>{displayName}</span>
              </div>
              <span style={{ color: "var(--color-border-strong)" }}>·</span>
              <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", color: "var(--color-text-faint)", fontSize: "0.8125rem" }}>
                <Clock size={13} />
                {timeAgo(caso.created_at, locale)}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", color: "var(--color-text-faint)", fontSize: "0.8125rem" }}>
                <Users size={13} />
                {caso.response_count} / {caso.response_cap} {t("responses")}
              </div>
              {!isResolved && !isFull && (
                <span style={{ fontSize: "0.75rem", fontWeight: 600, color: spotsLeft <= 5 ? "var(--color-warning)" : "var(--color-text-faint)", padding: "0.2rem 0.5rem", borderRadius: "999px", background: spotsLeft <= 5 ? "var(--color-warning-light)" : "transparent" }}>
                  {spotsLeft} {t("responses")}
                </span>
              )}
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              {userId && <BookmarkButton caseId={caso.id} />}
            </div>
          </div>
        </div>

        {/* Outcome banner */}
        {isResolved && caso.outcome && (
          <div style={{ display: "flex", gap: "0.875rem", padding: "1.125rem 1.25rem", background: "var(--color-success-light)", border: "1px solid var(--color-success)", borderRadius: "var(--radius-lg)", marginBottom: "1.25rem", alignItems: "flex-start" }}>
            <CheckCircle2 size={20} style={{ color: "var(--color-success)", flexShrink: 0, marginTop: "2px" }} />
            <div>
              <p style={{ fontWeight: 700, fontSize: "0.9375rem", color: "var(--color-text)", marginBottom: "0.25rem" }}>
                {t("resolvedBanner", { outcome: tOut(caso.outcome.outcome_rating) })}
              </p>
              {caso.outcome.description && (
                <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                  {caso.outcome.description}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Outcome prompt for author */}
        {isAuthor && !isResolved && !caso.outcome && (
          <div style={{ display: "flex", gap: "0.875rem", padding: "1.125rem 1.25rem", background: "var(--color-info-light)", border: "1px solid var(--color-info)", borderRadius: "var(--radius-lg)", marginBottom: "1.25rem", alignItems: "flex-start" }}>
            <AlertCircle size={20} style={{ color: "var(--color-info)", flexShrink: 0, marginTop: "2px" }} />
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 700, fontSize: "0.9375rem", color: "var(--color-text)", marginBottom: "0.25rem" }}>{t("outcomePromptTitle")}</p>
              <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginBottom: "0.75rem" }}>
                {t("outcomePromptBody")}
              </p>
              <OutcomeForm caseId={caso.id} optionC={caso.option_c ?? undefined} responseIds={caso.responses.map((r: any) => r.id)} />
            </div>
          </div>
        )}

        {/* Responses section */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <h2 style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--color-text)", letterSpacing: "-0.02em" }}>
              {t("adviceCount", { count: caso.response_count })}
            </h2>
            <span style={{ fontSize: "0.75rem", color: "var(--color-text-faint)" }}>{t("sortedByQuality")}</span>
          </div>

          <ResponseList
            responses={caso.responses}
            isAuthor={isAuthor}
            helpfulResponseIds={caso.outcome?.helpful_response_ids ?? []}
            currentUserId={currentUser?.id}
          />

          {!isResolved && !isFull && userId && !hasResponded && !isAuthor && (
            <div style={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "1.75rem" }}>
              <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--color-text)", marginBottom: "1.25rem" }}>{t("addAdvice")}</h3>
              <ResponseForm caseId={caso.id} hasOptionC={!!caso.option_c} />
            </div>
          )}

          {!userId && !isResolved && (
            <div style={{ textAlign: "center", padding: "2rem", background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)" }}>
              <p style={{ color: "var(--color-text-muted)", marginBottom: "1rem" }}>{t("signInToAdvise")}</p>
              <Link href="/iniciar-sesion" style={{ display: "inline-block", background: "var(--color-primary)", color: "white", fontWeight: 600, fontSize: "0.875rem", padding: "0.5rem 1.25rem", borderRadius: "var(--radius-md)", textDecoration: "none" }}>
                {t("signIn")}
              </Link>
            </div>
          )}

          {hasResponded && !isResolved && (
            <div style={{ textAlign: "center", padding: "1.25rem", background: "var(--color-success-light)", border: "1px solid var(--color-success)", borderRadius: "var(--radius-lg)", fontSize: "0.875rem", color: "var(--color-success)", fontWeight: 500 }}>
              {t("alreadyResponded")}
            </div>
          )}

          {isFull && !isResolved && (
            <div style={{ textAlign: "center", padding: "1.25rem", background: "var(--color-warning-light)", border: "1px solid var(--color-warning)", borderRadius: "var(--radius-lg)", fontSize: "0.875rem", color: "var(--color-warning)", fontWeight: 500 }}>
              {t("full", { cap: caso.response_cap })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status, label }: { status: string; label: string }) {
  const colors: Record<string, { bg: string; text: string }> = {
    OPEN:     { bg: "var(--color-open-bg)",     text: "var(--color-open)"     },
    RESOLVED: { bg: "var(--color-resolved-bg)", text: "var(--color-resolved)" },
    ARCHIVED: { bg: "var(--color-archived-bg)", text: "var(--color-archived)" },
  };
  const s = colors[status] ?? colors["OPEN"]!;
  return (
    <span style={{ fontSize: "0.75rem", fontWeight: 700, padding: "0.25rem 0.625rem", borderRadius: "999px", background: s.bg, color: s.text, textTransform: "uppercase", letterSpacing: "0.04em" }}>
      {label}
    </span>
  );
}

function Avatar({ src, name, size = 32 }: { src?: string | null; name: string; size?: number }) {
  if (src) {
    return <Image src={src} alt={name} width={size} height={size} style={{ borderRadius: "50%", objectFit: "cover" }} />;
  }
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: "var(--color-primary-light)", color: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: size * 0.4, flexShrink: 0 }}>
      {getInitials(name)}
    </div>
  );
}
