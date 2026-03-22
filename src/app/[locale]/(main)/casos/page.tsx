import { Suspense } from "react";
import { PlusCircle } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/navigation";
import { getCases } from "@/lib/actions/cases";
import { CaseCard } from "@/components/case/CaseCard";
import type { CaseCategory, Locale } from "@/types";

interface PageProps {
  params:       Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; filter?: string; page?: string }>;
}

async function CasesList({
  category,
  status,
  page,
  locale,
}: {
  category?: CaseCategory;
  status: "OPEN" | "RESOLVED";
  page: number;
  locale: string;
}) {
  const t = await getTranslations("cases");
  const { cases, total, totalPages } = await getCases({
    category,
    status,
    page,
    pageSize: 12,
    language: locale as Locale,
  });

  if (cases.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "4rem 1.5rem", background: "var(--color-card)", borderRadius: "var(--radius-lg)", border: "1px dashed var(--color-border-strong)" }}>
        <p style={{ color: "var(--color-text-muted)" }}>{t("empty")}</p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
        {total} {total === 1 ? (locale === "en" ? "case found" : "caso encontrado") : (locale === "en" ? "cases found" : "casos encontrados")}
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1rem" }}>
        {cases.map((c) => <CaseCard key={c.id} case={c} />)}
      </div>

      {totalPages > 1 && (
        <div style={{ display: "flex", gap: "0.5rem", justifyContent: "center", marginTop: "1rem" }}>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`/casos?page=${p}${category ? `&category=${category}` : ""}${status === "RESOLVED" ? "&filter=resolved" : ""}`}
              style={{
                width: "2.25rem", height: "2.25rem",
                display: "flex", alignItems: "center", justifyContent: "center",
                borderRadius: "var(--radius-sm)", fontSize: "0.875rem",
                fontWeight: p === page ? 700 : 400,
                background: p === page ? "var(--color-primary)" : "var(--color-card)",
                color: p === page ? "white" : "var(--color-text)",
                textDecoration: "none",
                border: "1px solid var(--color-border)",
              }}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default async function CasosPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const sp         = await searchParams;
  const t          = await getTranslations("cases");
  const category   = sp.category as CaseCategory | undefined;
  const isResolved = sp.filter === "resolved";
  const page       = parseInt(sp.page ?? "1", 10);

  // Category labels from translations
  const CATEGORIES: CaseCategory[] = ["COMMUNICATION", "JEALOUSY", "TRUST", "BREAKUP", "INFIDELITY", "DISTANCE", "FAMILY", "INTIMACY", "OTHER"];
  const tCat = await getTranslations("categories");

  return (
    <div style={{ padding: "2rem 0 4rem" }}>
      <div className="container-page">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem", marginBottom: "1.75rem", flexWrap: "wrap" }}>
          <div>
            <h1 style={{ fontSize: "1.875rem", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.03em", marginBottom: "0.375rem" }}>
              {isResolved ? t("titleResolved") : t("title")}
            </h1>
            <p style={{ color: "var(--color-text-muted)", fontSize: "0.9375rem" }}>
              {isResolved ? t("subtitleResolved") : t("subtitle")}
            </p>
          </div>

          <Link
            href="/casos/nuevo"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", background: "var(--color-primary)", color: "white", fontWeight: 600, fontSize: "0.9rem", padding: "0.625rem 1.125rem", borderRadius: "var(--radius-md)", textDecoration: "none", whiteSpace: "nowrap", flexShrink: 0 }}
          >
            <PlusCircle size={15} />
            {t("newCase")}
          </Link>
        </div>

        {/* Filter bar */}
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "2rem", alignItems: "center" }}>
          {/* Status toggle */}
          <div style={{ display: "flex", background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)", padding: "0.25rem", gap: "0.25rem", marginRight: "0.5rem" }}>
            {[
              { label: t("filterOpen"),     resolved: false },
              { label: t("filterResolved"), resolved: true  },
            ].map(({ label, resolved }) => (
              <Link
                key={label}
                href={`/casos${resolved ? "?filter=resolved" : ""}${category ? (resolved ? `&category=${category}` : `?category=${category}`) : ""}`}
                style={{ fontSize: "0.8125rem", fontWeight: 600, padding: "0.375rem 0.875rem", borderRadius: "var(--radius-sm)", textDecoration: "none", background: isResolved === resolved ? "var(--color-primary)" : "transparent", color: isResolved === resolved ? "white" : "var(--color-text-muted)", transition: "all 150ms" }}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Category filters */}
          <div style={{ display: "flex", gap: "0.375rem", flexWrap: "wrap" }}>
            <Link
              href={`/casos${isResolved ? "?filter=resolved" : ""}`}
              style={{ fontSize: "0.8125rem", fontWeight: !category ? 600 : 400, padding: "0.375rem 0.75rem", borderRadius: "var(--radius-md)", textDecoration: "none", background: !category ? "var(--color-primary-light)" : "var(--color-card)", color: !category ? "var(--color-primary)" : "var(--color-text-muted)", border: "1px solid", borderColor: !category ? "var(--color-primary-light)" : "var(--color-border)", transition: "all 150ms" }}
            >
              {t("filterAll")}
            </Link>
            {CATEGORIES.map((key) => (
              <Link
                key={key}
                href={`/casos?category=${key}${isResolved ? "&filter=resolved" : ""}`}
                style={{ fontSize: "0.8125rem", fontWeight: category === key ? 600 : 400, padding: "0.375rem 0.75rem", borderRadius: "var(--radius-md)", textDecoration: "none", background: category === key ? "var(--color-primary-light)" : "var(--color-card)", color: category === key ? "var(--color-primary)" : "var(--color-text-muted)", border: "1px solid", borderColor: category === key ? "var(--color-primary-light)" : "var(--color-border)", whiteSpace: "nowrap", transition: "all 150ms" }}
              >
                {tCat(key)}
              </Link>
            ))}
          </div>
        </div>

        {/* Cases */}
        <Suspense
          fallback={
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1rem" }}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: "200px", borderRadius: "var(--radius-lg)" }} />
              ))}
            </div>
          }
        >
          <CasesList category={category} status={isResolved ? "RESOLVED" : "OPEN"} page={page} locale={locale} />
        </Suspense>
      </div>
    </div>
  );
}
