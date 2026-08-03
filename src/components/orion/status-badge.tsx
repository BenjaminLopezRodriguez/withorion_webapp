import { cn } from "@/lib/utils";

export type StatusTone =
  "neutral" | "primary" | "success" | "warning" | "danger" | "info";

/**
 * Every tone pairs a soft surface with a foreground solved to clear 4.5:1
 * against that exact surface (see the contrast notes in globals.css). Borders
 * are omitted: the soft fill already separates the chip from the surface, and
 * an outline on a 20px pill is pure noise (§29, §38).
 */
const toneClasses: Record<StatusTone, string> = {
  neutral: "bg-surface-strong text-foreground-muted",
  primary: "bg-primary-soft text-primary-strong",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
};

interface StatusBadgeProps {
  children: React.ReactNode;
  tone?: StatusTone;
  /** Small leading dot — useful for live/availability states. */
  dot?: boolean;
  className?: string;
}

/**
 * Status chips are sparse and semantic (§38): status, urgency, availability,
 * relationship stage, explicit classifications. Not every metadata field
 * becomes a pill.
 *
 * State is never carried by colour alone (§58) — the chip always contains the
 * status word itself, so it reads correctly in greyscale and to a screen
 * reader. The dot is decorative and hidden from assistive tech.
 */
export function StatusBadge({
  children,
  tone = "neutral",
  dot = false,
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "rounded-chip inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium whitespace-nowrap",
        toneClasses[tone],
        className,
      )}
    >
      {dot ? (
        <span aria-hidden className="size-1.5 rounded-full bg-current" />
      ) : null}
      {children}
    </span>
  );
}
