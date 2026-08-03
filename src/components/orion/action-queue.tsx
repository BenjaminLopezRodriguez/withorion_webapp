import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { StatusBadge, type StatusTone } from "@/components/orion/status-badge";
import { Surface } from "@/components/orion/surface";
import { Button } from "@/components/ui/button";
import type { OperationalAlert, Severity } from "@/lib/types";

const severityTone: Record<Severity, StatusTone> = {
  critical: "danger",
  high: "warning",
  medium: "primary",
  low: "neutral",
};

const severityLabel: Record<Severity, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

/**
 * The ranked action queue (ruleset §"Action queue", §13, §28).
 *
 * Replaces a grid of equal-weight risk cards. A grid says "these four things
 * are equally important"; an ordered list says "do this one first", which is
 * the actual claim Orion is making. Rank is carried by position *and* by an
 * explicit number, so priority survives being read out of order or by a screen
 * reader.
 *
 * Each row states the consequence in the owner's words, names its severity in
 * text as well as colour (§58), and offers exactly one action (§28).
 */
export function ActionQueue({ alerts }: { alerts: OperationalAlert[] }) {
  return (
    <Surface pad="none" as="div">
      <ol className="divide-border/70 divide-y">
        {alerts.map((alert, i) => (
          <li
            key={alert.id}
            className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:gap-5 sm:p-6"
          >
            {/* Rank as a quiet numeral, not a badge — it orders without
                competing with the severity signal. */}
            <span
              aria-hidden
              className="text-foreground-faint w-6 shrink-0 text-lg tabular-nums"
            >
              {i + 1}
            </span>

            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-foreground text-base font-medium">
                {alert.title}
              </p>
              <p className="text-foreground-muted text-sm">
                {alert.consequence}
              </p>

              <details className="group">
                <summary className="text-foreground-muted hover:text-foreground min-h-control-md inline-flex cursor-pointer list-none items-center text-xs font-medium">
                  Why this is flagged
                  <span
                    aria-hidden
                    className="transition-orion ml-1 inline-block group-open:rotate-90"
                  >
                    ›
                  </span>
                </summary>
                <p className="text-foreground-muted mt-1.5 text-sm">
                  {alert.detail}
                </p>
              </details>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-0.5">
                <StatusBadge tone={severityTone[alert.severity]} dot>
                  {severityLabel[alert.severity]}
                </StatusBadge>
                <span className="text-foreground-muted text-xs capitalize">
                  {alert.category}
                </span>
                {/* Every risk states the effect of resolving it (§63). */}
                <span className="text-foreground-muted text-xs tabular-nums">
                  Resolving adds {alert.lift} readiness points
                </span>
              </div>
            </div>

            <Button
              asChild
              variant="secondary"
              className="w-full shrink-0 sm:w-auto"
            >
              <Link href={alert.href}>
                {alert.action}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </li>
        ))}
      </ol>
    </Surface>
  );
}
