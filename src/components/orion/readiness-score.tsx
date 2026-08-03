import { Progress } from "@/components/ui/progress";
import type { ReadinessBreakdown } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ReadinessScoreProps {
  score: number;
  breakdown: ReadinessBreakdown[];
  /** Smaller score type and tighter spacing — for sidebars and dense cards. */
  compact?: boolean;
  /** Hide the headline number when it is already shown alongside. */
  showScore?: boolean;
  /** Two-column factor list — stops five short rows stretching a wide card. */
  columns?: boolean;
  className?: string;
}

export function ReadinessScore({
  score,
  breakdown,
  compact = false,
  showScore = true,
  columns = false,
  className,
}: ReadinessScoreProps) {
  return (
    <div className={cn("space-y-6", className)}>
      <div className={cn("flex items-baseline gap-2", !showScore && "sr-only")}>
        <span
          className={cn(
            "text-foreground font-semibold tracking-tight tabular-nums",
            compact ? "text-4xl" : "text-6xl",
          )}
        >
          {score}%
        </span>
        <span className="text-foreground-muted text-sm">ready</span>
      </div>
      <ul
        className={cn(
          "space-y-4",
          compact && "space-y-3",
          columns && "space-y-0 gap-x-10 md:grid md:grid-cols-2",
        )}
      >
        {breakdown.map((d) => (
          <li
            key={d.key}
            className={cn("space-y-1.5", columns && "py-2 md:py-2.5")}
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-foreground text-sm font-medium">
                {d.label}
              </span>
              <span className="text-foreground-muted text-sm tabular-nums">
                {d.score}%
              </span>
            </div>
            <Progress
              value={d.score}
              aria-label={`${d.label} readiness`}
              className="h-1.5"
            />
            <p className="text-foreground-muted text-xs">{d.note}</p>
            {/* Explainable scoring: never a bare number — every factor names the
                one step that moves it. See docs/ux-research-2026.md §8. */}
            {d.nextStep ? (
              <p className="text-foreground/80 text-xs">
                {d.nextStep}
                {d.lift ? (
                  <span className="text-success ml-1.5 font-medium tabular-nums">
                    +{d.lift}
                  </span>
                ) : null}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
