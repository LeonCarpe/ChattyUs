import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatDistanceToNow } from "date-fns";
import { es, enUS } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function timeAgo(date: Date | string, locale: string = "es"): string {
  return formatDistanceToNow(new Date(date), {
    addSuffix: true,
    locale: locale === "en" ? enUS : es,
  });
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength).trimEnd() + "…";
}

export function getInitials(name?: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");
}

export function formatSuccessRate(rate: number): string {
  return `${Math.round(rate * 100)}%`;
}

export function getSpotsLeft(responseCap: number, responseCount: number): number {
  return Math.max(0, responseCap - responseCount);
}

export function isCaseFull(responseCap: number, responseCount: number): boolean {
  return responseCount >= responseCap;
}
