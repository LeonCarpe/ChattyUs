"use client";

import { useState, useTransition } from "react";
import { Link } from "@/lib/navigation";
import Image from "next/image";
import {
  ThumbsUp,
  Star,
  Flag,
  ChevronDown,
  ChevronUp,
  Award,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { rateResponse, voteResponseQuality, flagResponse } from "@/lib/actions/responses";
import { timeAgo, getInitials, formatSuccessRate } from "@/lib/utils";
import type { ResponseWithAuthor } from "@/types";

interface ResponseListProps {
  responses: ResponseWithAuthor[];
  isAuthor: boolean;
  helpfulResponseIds: string[];
  currentUserId?: string;
}

export function ResponseList({
  responses,
  isAuthor,
  helpfulResponseIds,
  currentUserId,
}: ResponseListProps) {
  if (responses.length === 0) {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "3rem 1.5rem",
          background: "var(--color-card)",
          border: "1px dashed var(--color-border-strong)",
          borderRadius: "var(--radius-lg)",
          color: "var(--color-text-muted)",
          fontSize: "0.9375rem",
        }}
      >
        Aún no hay consejos. ¡Sé el primero en dar tu opinión!
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
      {responses.map((response, index) => (
        <ResponseCard
          key={response.id}
          response={response}
          isAuthor={isAuthor}
          isHelpful={helpfulResponseIds.includes(response.id)}
          rank={index + 1}
          currentUserId={currentUserId}
        />
      ))}
    </div>
  );
}

// ─── Response Card ─────────────────────────────

function ResponseCard({
  response,
  isAuthor,
  isHelpful,
  rank,
  currentUserId,
}: {
  response: ResponseWithAuthor;
  isAuthor: boolean;
  isHelpful: boolean;
  rank: number;
  currentUserId?: string;
}) {
  const tCat = useTranslations("categories");
  const [expanded, setExpanded] = useState(rank <= 3);
  const [showRatingForm, setShowRatingForm] = useState(false);
  const [showFlagForm, setShowFlagForm] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [voted, setVoted] = useState(false);
  const [voteCount, setVoteCount] = useState(response.vote_count);
  const [rated, setRated] = useState(!!response.creator_rating);

  const isOwnResponse = currentUserId === response.author_id;
  const displayName =
    response.author?.name ?? response.author?.username ?? "Asesor";

  const handleVote = () => {
    if (!currentUserId || isOwnResponse) return;
    startTransition(async () => {
      const result = await voteResponseQuality(response.id);
      setVoted(result.voted);
      setVoteCount((c) => c + (result.voted ? 1 : -1));
    });
  };

  return (
    <div
      style={{
        background: "var(--color-card)",
        border: `1px solid ${isHelpful ? "var(--color-success)" : "var(--color-border)"}`,
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
        transition: "border-color 150ms",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.75rem",
          padding: "1rem 1.25rem",
          borderBottom: expanded ? "1px solid var(--color-border)" : "none",
          cursor: "pointer",
        }}
        onClick={() => setExpanded((e) => !e)}
      >
        {/* Rank */}
        <span
          style={{
            fontSize: "0.75rem",
            fontWeight: 700,
            color: rank <= 3 ? "var(--color-primary)" : "var(--color-text-faint)",
            minWidth: "1.5rem",
          }}
        >
          #{rank}
        </span>

        {/* Option badge */}
        <span
          style={{
            fontSize: "0.75rem",
            fontWeight: 800,
            padding: "0.25rem 0.625rem",
            borderRadius: "999px",
            background: "var(--color-primary-light)",
            color: "var(--color-primary)",
            flexShrink: 0,
          }}
        >
          Opción {response.chosen_option}
        </span>

        {/* Author */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            flex: 1,
            minWidth: 0,
          }}
        >
          <Avatar src={response.author?.image_url} name={displayName} size={24} />
          <div style={{ minWidth: 0 }}>
            {response.author?.username ? (
              <Link
                href={`/perfil/${response.author.username}`}
                onClick={(e) => e.stopPropagation()}
                style={{
                  fontSize: "0.8125rem",
                  fontWeight: 600,
                  color: "var(--color-text)",
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  display: "block",
                }}
              >
                {displayName}
              </Link>
            ) : (
              <span
                style={{
                  fontSize: "0.8125rem",
                  fontWeight: 600,
                  color: "var(--color-text)",
                }}
              >
                {displayName}
              </span>
            )}

            {/* Rep */}
            {response.author && response.author.advice_count > 0 && (
              <span
                style={{
                  fontSize: "0.6875rem",
                  color: response.author.success_rate >= 0.7 ? "var(--color-success)" : "var(--color-text-faint)",
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: "0.2rem",
                }}
              >
                {response.author.success_rate >= 0.7 && <Award size={11} />}
                {formatSuccessRate(response.author.success_rate)} de acierto
              </span>
            )}
          </div>
        </div>

        {/* Creator rating stars */}
        {response.creator_rating && (
          <div
            style={{
              display: "flex",
              gap: "1px",
              alignItems: "center",
            }}
          >
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={12}
                style={{
                  color: "var(--color-warning)",
                  fill:
                    i < Math.round(response.creator_rating!) ? "currentColor" : "none",
                }}
              />
            ))}
          </div>
        )}

        {/* Helpful badge */}
        {isHelpful && (
          <span
            style={{
              fontSize: "0.6875rem",
              fontWeight: 700,
              padding: "0.2rem 0.5rem",
              borderRadius: "999px",
              background: "var(--color-success-light)",
              color: "var(--color-success)",
              flexShrink: 0,
            }}
          >
            ★ Útil
          </span>
        )}

        {/* Time + expand */}
        <span
          style={{
            fontSize: "0.75rem",
            color: "var(--color-text-faint)",
            flexShrink: 0,
          }}
        >
          {timeAgo(response.created_at)}
        </span>
        {expanded ? (
          <ChevronUp size={16} style={{ color: "var(--color-text-faint)", flexShrink: 0 }} />
        ) : (
          <ChevronDown size={16} style={{ color: "var(--color-text-faint)", flexShrink: 0 }} />
        )}
      </div>

      {/* Body */}
      {expanded && (
        <div style={{ padding: "1.125rem 1.25rem" }}>
          {/* Reasoning */}
          <p
            style={{
              fontSize: "0.9375rem",
              color: "var(--color-text)",
              lineHeight: 1.7,
              marginBottom: response.past_experience ? "1rem" : "0",
            }}
          >
            {response.reasoning}
          </p>

          {/* Past experience */}
          {response.past_experience && (
            <div
              style={{
                padding: "0.875rem",
                background: "var(--color-surface)",
                borderLeft: "3px solid var(--color-primary)",
                borderRadius: "0 var(--radius-sm) var(--radius-sm) 0",
                marginTop: "0.75rem",
                marginBottom: "0.75rem",
              }}
            >
              <p
                style={{
                  fontSize: "0.8125rem",
                  fontWeight: 600,
                  color: "var(--color-primary)",
                  marginBottom: "0.25rem",
                }}
              >
                Experiencia propia
              </p>
              <p
                style={{
                  fontSize: "0.875rem",
                  color: "var(--color-text-muted)",
                  lineHeight: 1.6,
                }}
              >
                {response.past_experience}
              </p>
            </div>
          )}

          {/* Expertise tags */}
          {response.author && response.author.expertise_tags.length > 0 && (
            <div
              style={{
                display: "flex",
                gap: "0.375rem",
                flexWrap: "wrap",
                marginTop: "0.75rem",
              }}
            >
              {response.author.expertise_tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  style={{
                    fontSize: "0.6875rem",
                    padding: "0.15rem 0.4rem",
                    borderRadius: "999px",
                    background: "var(--color-border)",
                    color: "var(--color-text-faint)",
                  }}
                >
                  {tCat(tag)}
                </span>
              ))}
            </div>
          )}

          {/* Actions */}
          <div
            style={{
              display: "flex",
              gap: "0.5rem",
              marginTop: "1rem",
              paddingTop: "0.875rem",
              borderTop: "1px solid var(--color-border)",
              alignItems: "center",
            }}
          >
            {/* Vote */}
            {currentUserId && !isOwnResponse && (
              <button
                onClick={handleVote}
                disabled={isPending}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.3rem",
                  background: voted ? "var(--color-primary-light)" : "transparent",
                  border: "1px solid var(--color-border)",
                  color: voted ? "var(--color-primary)" : "var(--color-text-muted)",
                  fontWeight: 600,
                  fontSize: "0.8125rem",
                  padding: "0.375rem 0.75rem",
                  borderRadius: "var(--radius-sm)",
                  cursor: "pointer",
                  transition: "all 150ms",
                }}
              >
                <ThumbsUp size={13} />
                {voteCount > 0 ? voteCount : "Útil"}
              </button>
            )}

            {/* Rate (author only) */}
            {isAuthor && !rated && (
              <button
                onClick={() => setShowRatingForm((v) => !v)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.3rem",
                  background: showRatingForm ? "var(--color-warning-light)" : "transparent",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-warning)",
                  fontWeight: 600,
                  fontSize: "0.8125rem",
                  padding: "0.375rem 0.75rem",
                  borderRadius: "var(--radius-sm)",
                  cursor: "pointer",
                }}
              >
                <Star size={13} />
                Calificar
              </button>
            )}

            {/* Flag */}
            {currentUserId && !isOwnResponse && (
              <button
                onClick={() => setShowFlagForm((v) => !v)}
                style={{
                  marginLeft: "auto",
                  background: "transparent",
                  border: "none",
                  color: "var(--color-text-faint)",
                  cursor: "pointer",
                  padding: "0.375rem",
                  borderRadius: "var(--radius-sm)",
                  display: "flex",
                  alignItems: "center",
                }}
                title="Reportar"
              >
                <Flag size={14} />
              </button>
            )}
          </div>

          {/* Rating form */}
          {showRatingForm && isAuthor && (
            <RatingForm
              responseId={response.id}
              onDone={() => {
                setShowRatingForm(false);
                setRated(true);
              }}
            />
          )}

          {/* Flag form */}
          {showFlagForm && (
            <FlagForm
              responseId={response.id}
              onDone={() => setShowFlagForm(false)}
            />
          )}
        </div>
      )}
    </div>
  );
}

// ─── Rating form ──────────────────────────────

function RatingForm({
  responseId,
  onDone,
}: {
  responseId: string;
  onDone: () => void;
}) {
  const [values, setValues] = useState({ helpfulness: 3, clarity: 3, relevance: 3 });
  const [isPending, startTransition] = useTransition();

  const handleSubmit = () => {
    startTransition(async () => {
      await rateResponse({ responseId, ...values });
      onDone();
    });
  };

  return (
    <div
      style={{
        marginTop: "0.875rem",
        padding: "1rem",
        background: "var(--color-surface)",
        borderRadius: "var(--radius-md)",
        border: "1px solid var(--color-border)",
        display: "flex",
        flexDirection: "column",
        gap: "0.875rem",
      }}
    >
      <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--color-text)" }}>
        Califica este consejo (1–5)
      </p>
      {(["helpfulness", "clarity", "relevance"] as const).map((field) => {
        const labels = {
          helpfulness: "Utilidad",
          clarity: "Claridad",
          relevance: "Relevancia",
        };
        return (
          <div key={field} style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <span
              style={{
                fontSize: "0.8125rem",
                color: "var(--color-text-muted)",
                minWidth: "80px",
              }}
            >
              {labels[field]}
            </span>
            <div style={{ display: "flex", gap: "0.25rem" }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setValues((v) => ({ ...v, [field]: n }))}
                  style={{
                    width: "2rem",
                    height: "2rem",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--color-border)",
                    background:
                      values[field] >= n
                        ? "var(--color-warning)"
                        : "var(--color-card)",
                    color: values[field] >= n ? "white" : "var(--color-text-muted)",
                    fontWeight: 700,
                    fontSize: "0.8125rem",
                    cursor: "pointer",
                    transition: "all 100ms",
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        );
      })}
      <button
        onClick={handleSubmit}
        disabled={isPending}
        style={{
          background: "var(--color-primary)",
          border: "none",
          color: "white",
          fontWeight: 600,
          fontSize: "0.875rem",
          padding: "0.5rem 1rem",
          borderRadius: "var(--radius-sm)",
          cursor: isPending ? "not-allowed" : "pointer",
          alignSelf: "flex-end",
        }}
      >
        {isPending ? "Guardando…" : "Guardar calificación"}
      </button>
    </div>
  );
}

// ─── Flag form ────────────────────────────────

function FlagForm({
  responseId,
  onDone,
}: {
  responseId: string;
  onDone: () => void;
}) {
  const [reason, setReason] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = () => {
    if (!reason) return;
    startTransition(async () => {
      await flagResponse(responseId);
      onDone();
    });
  };

  return (
    <div
      style={{
        marginTop: "0.875rem",
        padding: "1rem",
        background: "var(--color-error-light)",
        borderRadius: "var(--radius-md)",
        border: "1px solid var(--color-error)",
        display: "flex",
        flexDirection: "column",
        gap: "0.625rem",
      }}
    >
      <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--color-text)" }}>
        ¿Por qué reportas este consejo?
      </p>
      <select
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        style={{
          padding: "0.5rem",
          border: "1px solid var(--color-border-strong)",
          borderRadius: "var(--radius-sm)",
          fontSize: "0.875rem",
          color: "var(--color-text)",
        }}
      >
        <option value="">Selecciona…</option>
        <option value="harmful">Consejo dañino o peligroso</option>
        <option value="abusive">Lenguaje abusivo</option>
        <option value="spam">Spam o contenido irrelevante</option>
        <option value="other">Otro</option>
      </select>
      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
        <button
          onClick={onDone}
          style={{
            background: "transparent",
            border: "1px solid var(--color-border-strong)",
            color: "var(--color-text-muted)",
            fontWeight: 500,
            fontSize: "0.8125rem",
            padding: "0.4rem 0.875rem",
            borderRadius: "var(--radius-sm)",
            cursor: "pointer",
          }}
        >
          Cancelar
        </button>
        <button
          onClick={handleSubmit}
          disabled={!reason || isPending}
          style={{
            background: "var(--color-error)",
            border: "none",
            color: "white",
            fontWeight: 600,
            fontSize: "0.8125rem",
            padding: "0.4rem 0.875rem",
            borderRadius: "var(--radius-sm)",
            cursor: !reason || isPending ? "not-allowed" : "pointer",
            opacity: !reason ? 0.5 : 1,
          }}
        >
          {isPending ? "Reportando…" : "Reportar"}
        </button>
      </div>
    </div>
  );
}

// ─── Avatar helper ────────────────────────────

function Avatar({ src, name, size = 32 }: { src?: string | null; name: string; size?: number }) {
  if (src) {
    return (
      <Image
        src={src}
        alt={name}
        width={size}
        height={size}
        style={{ borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
      />
    );
  }
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: "var(--color-primary-light)",
        color: "var(--color-primary)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 700,
        fontSize: size * 0.38,
        flexShrink: 0,
      }}
    >
      {getInitials(name)}
    </div>
  );
}
