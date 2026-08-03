import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Avatar fallback initials — up to two, uppercased. */
export function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0] ?? "")
    .join("")
    .toUpperCase();
}

/**
 * Lowercases only the first character, for splicing a sentence-cased string
 * mid-sentence. `String.toLowerCase()` would destroy proper nouns further in.
 */
export function lowerFirst(value: string) {
  return value.charAt(0).toLowerCase() + value.slice(1);
}

export function formatCurrency(value: number, fractionDigits = 0) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

export function formatRelativeTime(date: Date, now = new Date()) {
  const diffMinutes = Math.round((date.getTime() - now.getTime()) / 60_000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const units = [
    { unit: "minute" as const, minutes: 1 },
    { unit: "hour" as const, minutes: 60 },
    { unit: "day" as const, minutes: 60 * 24 },
    { unit: "month" as const, minutes: 60 * 24 * 30 },
  ];
  let chosen = units[0]!;
  for (const u of units) {
    if (Math.abs(diffMinutes) >= u.minutes) chosen = u;
  }
  return rtf.format(Math.round(diffMinutes / chosen.minutes), chosen.unit);
}
