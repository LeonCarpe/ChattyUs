import { Suspense } from "react";
import { PlusCircle, TrendingUp, CheckCircle2, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/navigation";
import { getCases } from "@/lib/actions/cases";
import { CaseCard } from "@/components/case/CaseCard";
import { sql } from "@/lib/db";
import type { Locale } from "@/types";

interface PageProps {
  params: Promise<{ locale: string }>;
}

async function getStats(language: Locale) {
  const [totalRow, resolvedRow, advisorsRow] = await Promise.all([
    sql`SELECT COUNT(*)::int AS cnt FROM cases WHERE language = ${language}`,
    sql`SELECT COUNT(*)::int AS cnt FROM cases WHERE status = 'RESOLVED' AND language = ${language}`,
    sql`SELECT COUNT(DISTINCT r.author_id)::int AS cnt FROM responses r JOIN cases c ON c.id = r.case_id WHERE r.author_id IS NOT NULL AND c.language = ${language}`,
  ]);
  return {
    totalCases:    (totalRow[0]?.cnt    as number) ?? 0,
    resolvedCases: (resolvedRow[0]?.cnt  as number) ?? 0,
    totalAdvisors: (advisorsRow[0]?.cnt  as number) ?? 0,
  };
}

async function RecentCases({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const lang = locale as Locale;
  const { cases } = await getCases({ status: "OPEN", pageSize: 6, language: lang });
  const { cases: resolvedCases } = await getCases({ status: "RESOLVED", pageSize: 3, language: lang });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
      <section>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem" }}>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--color-text)", letterSpacing: "-0.02em" }}>
            {t("openCases")}
          </h2>
          <Link href="/casos" style={{ fontSize: "0.875rem", color: "var(--color-primary)", textDecoration: "none", fontWeight: 500 }}>
            {t("viewAll")}
          </Link>
        </div>

        {cases.length === 0 ? (
          <EmptyState locale={locale} />
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1rem" }}>
            {cases.map((c) => <CaseCard key={c.id} case={c} />)}
          </div>
        )}
      </section>

      {resolvedCases.length > 0 && (
        <section>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.25rem" }}>
            <CheckCircle2 size={18} style={{ color: "var(--color-resolved)" }} />
            <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--color-text)", letterSpacing: "-0.02em" }}>
              {t("resolvedRecent")}
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1rem" }}>
            {resolvedCases.map((c) => <CaseCard key={c.id} case={c} />)}
          </div>
        </section>
      )}
    </div>
  );
}

async function EmptyState({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  return (
    <div style={{ textAlign: "center", padding: "3rem 1.5rem", background: "var(--color-card)", border: "1px dashed var(--color-border-strong)", borderRadius: "var(--radius-lg)" }}>
      <p style={{ color: "var(--color-text-muted)", marginBottom: "1rem" }}>{t("emptyState")}</p>
      <Link href="/casos/nuevo" style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", background: "var(--color-primary)", color: "white", fontWeight: 600, fontSize: "0.875rem", padding: "0.5rem 1.125rem", borderRadius: "var(--radius-md)", textDecoration: "none" }}>
        <PlusCircle size={15} />
        {t("createFirst")}
      </Link>
    </div>
  );
}

async function StatsBar({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const stats = await getStats(locale as Locale);

  return (
    <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", justifyContent: "center", marginBottom: "3rem" }}>
      {[
        { icon: TrendingUp,   label: t("statsTotalCases"),    value: stats.totalCases },
        { icon: CheckCircle2, label: t("statsResolvedCases"), value: stats.resolvedCases, color: "var(--color-resolved)" },
        { icon: Users,        label: t("statsActiveAdvisors"), value: stats.totalAdvisors },
      ].map(({ icon: Icon, label, value, color }) => (
        <div key={label} style={{ display: "flex", alignItems: "center", gap: "0.625rem", background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "0.75rem 1.25rem" }}>
          <Icon size={16} color={color ?? "var(--color-primary)"} />
          <div>
            <div style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--color-text)", lineHeight: 1.2 }}>
              {value.toLocaleString(locale === 'en' ? 'en-US' : 'es-ES')}
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>{label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations("home");

  return (
    <>
      {/* Hero */}
      <section style={{ background: "linear-gradient(180deg, var(--color-primary-light) 0%, var(--color-surface) 100%)", padding: "4rem 0 3rem", textAlign: "center" }}>
        <div className="container-page">
          <div style={{ display: "inline-flex", alignItems: "center", background: "var(--color-primary)", color: "white", fontSize: "0.75rem", fontWeight: 600, padding: "0.3rem 0.75rem", borderRadius: "999px", marginBottom: "1.25rem", letterSpacing: "0.04em", textTransform: "uppercase" }}>
            {t("badge")}
          </div>

          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.25rem)", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.04em", lineHeight: 1.15, marginBottom: "1.25rem", maxWidth: "720px", marginInline: "auto" }}>
            {t("headline")}
          </h1>

          <p style={{ fontSize: "1.125rem", color: "var(--color-text-muted)", maxWidth: "540px", marginInline: "auto", lineHeight: 1.7, marginBottom: "2rem" }}>
            {t("subheadline")}
          </p>

          <div style={{ display: "flex", gap: "0.875rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/casos/nuevo" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", background: "var(--color-primary)", color: "white", fontWeight: 700, fontSize: "1rem", padding: "0.75rem 1.75rem", borderRadius: "var(--radius-md)", textDecoration: "none" }}>
              <PlusCircle size={18} />
              {t("ctaShare")}
            </Link>
            <Link href="/casos" style={{ display: "inline-flex", alignItems: "center", background: "white", color: "var(--color-text)", fontWeight: 600, fontSize: "1rem", padding: "0.75rem 1.75rem", borderRadius: "var(--radius-md)", textDecoration: "none", border: "1px solid var(--color-border-strong)" }}>
              {t("ctaExplore")}
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: "3rem 0", background: "var(--color-card)", borderBottom: "1px solid var(--color-border)" }}>
        <div className="container-page">
          <h2 style={{ textAlign: "center", fontWeight: 600, color: "var(--color-text-muted)", marginBottom: "2rem", letterSpacing: "0.02em", textTransform: "uppercase", fontSize: "0.8125rem" }}>
            {t("howItWorks")}
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.5rem", maxWidth: "900px", marginInline: "auto" }}>
            {(["01", "02", "03", "04"] as const).map((step, i) => {
              const titles = [t("step1Title"), t("step2Title"), t("step3Title"), t("step4Title")];
              const descs  = [t("step1Desc"),  t("step2Desc"),  t("step3Desc"),  t("step4Desc")];
              return (
                <div key={step} style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
                  <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--color-primary)", letterSpacing: "0.06em" }}>{step}</div>
                  <div style={{ fontSize: "1rem", fontWeight: 700, color: "var(--color-text)" }}>{titles[i]}</div>
                  <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>{descs[i]}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Cases feed */}
      <section style={{ padding: "3rem 0" }}>
        <div className="container-page">
          <Suspense fallback={<CasesSkeleton />}>
            <StatsBar locale={locale} />
            <RecentCases locale={locale} />
          </Suspense>
        </div>
      </section>
    </>
  );
}

function CasesSkeleton() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1rem" }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} style={{ height: "200px", borderRadius: "var(--radius-lg)" }} className="skeleton" />
      ))}
    </div>
  );
}
