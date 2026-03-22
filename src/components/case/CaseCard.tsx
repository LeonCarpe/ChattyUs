import { Link } from "@/lib/navigation";
import { Users, Clock, CheckCircle2 } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { type CaseWithAuthor } from "@/types";
import { timeAgo, getSpotsLeft, truncate } from "@/lib/utils";

interface CaseCardProps {
  case: CaseWithAuthor;
}

export async function CaseCard({ case: c }: CaseCardProps) {
  const locale = await getLocale();
  const tCat = await getTranslations("categories");
  const tRel = await getTranslations("relationships");
  const tOut = await getTranslations("outcomes");

  const isResolved = c.status === "RESOLVED";
  const spotsLeft = getSpotsLeft(c.response_cap, c.response_count);
  const isFull = spotsLeft === 0;

  return (
    <Link href={`/casos/${c.id}`} style={{ textDecoration: "none", display: "block" }}>
      <article
        className="card card-hover"
        style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.875rem" }}
      >
        {/* Status + category row */}
        <div style={{ display: "flex", gap: "0.375rem", flexWrap: "wrap", alignItems: "center" }}>
          <StatusDot resolved={isResolved} />
          <span
            style={{
              fontSize: "0.6875rem",
              fontWeight: 700,
              padding: "0.2rem 0.5rem",
              borderRadius: "999px",
              background: "var(--color-primary-light)",
              color: "var(--color-primary)",
              textTransform: "uppercase",
              letterSpacing: "0.04em",
            }}
          >
            {tCat(c.category)}
          </span>
          <span
            style={{
              fontSize: "0.6875rem",
              padding: "0.2rem 0.5rem",
              borderRadius: "999px",
              background: "var(--color-border)",
              color: "var(--color-text-faint)",
            }}
          >
            {tRel(c.relationship_type)}
          </span>
          {c.duration && (
            <span style={{ fontSize: "0.6875rem", color: "var(--color-text-faint)" }}>
              · {c.duration}
            </span>
          )}
        </div>

        {/* Title */}
        <h3
          style={{
            fontSize: "1rem",
            fontWeight: 700,
            color: "var(--color-text)",
            lineHeight: 1.4,
            letterSpacing: "-0.015em",
          }}
        >
          {c.title}
        </h3>

        {/* Context excerpt */}
        <p
          style={{
            fontSize: "0.875rem",
            color: "var(--color-text-muted)",
            lineHeight: 1.6,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {truncate(c.context, 180)}
        </p>

        {/* Options preview */}
        <div style={{ display: "flex", gap: "0.375rem" }}>
          {[
            { key: "A", text: c.option_a },
            { key: "B", text: c.option_b },
            ...(c.option_c ? [{ key: "C", text: c.option_c }] : []),
          ].map(({ key, text }) => {
            const isChosen = c.outcome_option === key;
            return (
              <div
                key={key}
                style={{
                  flex: 1,
                  padding: "0.5rem 0.625rem",
                  borderRadius: "var(--radius-sm)",
                  background: isChosen ? "var(--color-success-light)" : "var(--color-surface)",
                  border: `1px solid ${isChosen ? "var(--color-success)" : "var(--color-border)"}`,
                  fontSize: "0.75rem",
                  color: isChosen ? "var(--color-success)" : "var(--color-text-muted)",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.2rem",
                }}
              >
                <span style={{ fontWeight: 700, fontSize: "0.6875rem", color: isChosen ? "var(--color-success)" : "var(--color-primary)" }}>
                  {key}
                </span>
                <span
                  style={{
                    display: "-webkit-box",
                    WebkitLineClamp: 1,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                    lineHeight: 1.4,
                  }}
                >
                  {truncate(text, 45)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Resolved outcome */}
        {isResolved && c.outcome_rating && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.375rem",
              padding: "0.5rem 0.75rem",
              background: "var(--color-success-light)",
              borderRadius: "var(--radius-sm)",
              fontSize: "0.8125rem",
              fontWeight: 600,
              color: "var(--color-success)",
            }}
          >
            <CheckCircle2 size={14} />
            {tOut(c.outcome_rating)}
          </div>
        )}

        {/* Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            marginTop: "auto",
            paddingTop: "0.625rem",
            borderTop: "1px solid var(--color-border)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", fontSize: "0.75rem", color: "var(--color-text-faint)" }}>
            <Users size={12} />
            <span>{c.response_count}/{c.response_cap}</span>
          </div>

          {!isResolved && !isFull && (
            <span
              style={{
                fontSize: "0.6875rem",
                fontWeight: 600,
                color: spotsLeft <= 5 ? "var(--color-warning)" : "var(--color-text-faint)",
                padding: "0.15rem 0.4rem",
                borderRadius: "999px",
                background: spotsLeft <= 5 ? "var(--color-warning-light)" : "transparent",
              }}
            >
              {spotsLeft}
            </span>
          )}

          {isFull && !isResolved && (
            <span style={{ fontSize: "0.6875rem", fontWeight: 600, color: "var(--color-text-faint)" }}>
              ✓
            </span>
          )}

          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              gap: "0.25rem",
              fontSize: "0.75rem",
              color: "var(--color-text-faint)",
            }}
          >
            <Clock size={12} />
            {timeAgo(c.created_at, locale)}
          </div>
        </div>
      </article>
    </Link>
  );
}

function StatusDot({ resolved }: { resolved: boolean }) {
  return (
    <div
      style={{
        width: 7,
        height: 7,
        borderRadius: "50%",
        background: resolved ? "var(--color-resolved)" : "var(--color-open)",
        flexShrink: 0,
      }}
    />
  );
}
