"use client";

import { useState, useTransition } from "react";
import { Bookmark } from "lucide-react";
import { toggleBookmark } from "@/lib/actions/cases";

export function BookmarkButton({ caseId, initialBookmarked = false }: { caseId: string; initialBookmarked?: boolean }) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [isPending, startTransition] = useTransition();

  const handleClick = () => {
    startTransition(async () => {
      const result = await toggleBookmark(caseId);
      setBookmarked(result.bookmarked);
    });
  };

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      title={bookmarked ? "Quitar marcador" : "Guardar caso"}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.25rem",
        background: bookmarked ? "var(--color-primary-light)" : "transparent",
        border: "1px solid var(--color-border)",
        color: bookmarked ? "var(--color-primary)" : "var(--color-text-muted)",
        padding: "0.375rem 0.625rem",
        borderRadius: "var(--radius-sm)",
        cursor: isPending ? "not-allowed" : "pointer",
        transition: "all 150ms",
        fontSize: "0.8125rem",
        fontWeight: 500,
      }}
    >
      <Bookmark
        size={15}
        fill={bookmarked ? "currentColor" : "none"}
      />
      {bookmarked ? "Guardado" : "Guardar"}
    </button>
  );
}
