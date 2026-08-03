import { Check } from "lucide-react";

import { TRUST_STAGES, TRUST_STAGE_LABELS, type TrustStage } from "@/lib/types";
import { cn } from "@/lib/utils";

interface TrustProgressProps {
  stage: TrustStage;
  /** Tighter type, no explainer — for cards and sidebars. */
  compact?: boolean;
  className?: string;
}

/**
 * The 5-rung trust ladder. Coverage is earned, not requested.
 *
 * The stage is *named first* and the path is supporting evidence beneath it
 * (ruleset §"Relationship progression": no unexplained teal bars, §68:
 * consequence before score). A bare row of coloured segments tells the owner
 * nothing about what this person is actually cleared to do.
 */
export function TrustProgress({
  stage,
  compact = false,
  className,
}: TrustProgressProps) {
  const current = TRUST_STAGES.indexOf(stage);
  const label = TRUST_STAGE_LABELS[stage];

  return (
    <div className={cn("space-y-1.5", className)}>
      {compact ? (
        <p className="text-foreground text-xs font-medium">
          {label}
          <span className="text-foreground-muted font-normal">
            {" · "}stage {current + 1} of {TRUST_STAGES.length}
          </span>
        </p>
      ) : null}

      <ol
        className="flex items-center gap-1"
        aria-label={`Trust stage: ${label}, stage ${current + 1} of ${TRUST_STAGES.length}`}
      >
        {TRUST_STAGES.map((s, i) => {
          const done = i <= current;
          return (
            <li
              key={s}
              className="flex min-w-0 flex-1 flex-col gap-1.5"
              aria-current={i === current ? "step" : undefined}
            >
              <span
                aria-hidden
                className={cn(
                  "flex h-1.5 items-center rounded-full",
                  done ? "bg-primary" : "bg-surface-strong",
                )}
              />
              {compact ? null : (
                <span
                  className={cn(
                    "flex items-center gap-1 text-[11px] leading-tight",
                    done
                      ? "text-foreground font-medium"
                      : "text-foreground-muted",
                  )}
                >
                  {i < current ? (
                    <Check
                      className="text-primary-strong size-3 shrink-0"
                      aria-hidden
                    />
                  ) : null}
                  <span className="truncate">{TRUST_STAGE_LABELS[s]}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>

      {compact ? null : (
        <p className="text-foreground-muted text-xs">
          Emergency coverage is earned through smaller working relationships —
          each rung comes from real shifts worked together.
        </p>
      )}
    </div>
  );
}
