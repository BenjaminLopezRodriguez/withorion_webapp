import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Three distinct empty kinds, never conflated (docs/ux-research-2026.md §8):
 * - "setup"      nothing configured yet → dashed border, one primary action
 * - "affirmative" nothing is wrong → solid border, success tone, reads as good news
 * - "filtered"    search matched nothing → dashed border, clear-the-filter action
 */
type EmptyStateTone = "setup" | "affirmative" | "filtered";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  tone?: EmptyStateTone;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  tone = "setup",
  className,
}: EmptyStateProps) {
  const affirmative = tone === "affirmative";

  return (
    <div
      className={cn(
        // Calm central composition with real breathing room — the Atlas Labs
        // lesson the runbook names for first-run and empty states. The setup
        // and filtered tones keep a dashed edge because an empty region needs
        // an explicit boundary to read as "nothing here yet" rather than as a
        // rendering failure; the affirmative tone is a real surface.
        "rounded-surface flex flex-col items-center justify-center px-6 py-16 text-center",
        affirmative
          ? "bg-surface shadow-xs"
          : "border-border border border-dashed",
        className,
      )}
    >
      {Icon ? (
        <div
          className={cn(
            "mb-5 flex size-11 items-center justify-center rounded-full",
            affirmative
              ? "bg-success-soft text-success"
              : "bg-primary-soft text-primary-strong",
          )}
        >
          <Icon className="size-5" aria-hidden />
        </div>
      ) : null}
      {/* The serif moment, scoped to first-run and empty states. */}
      <p className="text-editorial text-foreground text-xl">{title}</p>
      {description ? (
        <p className="text-foreground-muted mt-2 max-w-sm text-sm">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
