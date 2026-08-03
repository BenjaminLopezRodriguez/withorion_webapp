import { ArrowRight, TriangleAlert } from "lucide-react";
import Link from "next/link";

import { StatusBadge } from "@/components/orion/status-badge";
import { Surface } from "@/components/orion/surface";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { CoverageSlot } from "@/lib/types";
import { cn } from "@/lib/utils";

interface BusinessStatusProps {
  /** Days the business can run unattended — the consequence, shown first. */
  autonomyDays: number;
  score: number;
  /** Score reachable once every open risk is cleared. */
  ceiling: number;
  /** Plain-language reason the score is not higher. */
  weakestLink: string;
  openRiskCount: number;
  coverage: CoverageSlot[];
  className?: string;
}

function autonomySentence(days: number, businessName = "Northstar Coffee") {
  if (days <= 0) return `${businessName} cannot currently operate without you.`;
  if (days === 1)
    return `${businessName} can operate for about one day without you.`;
  return `${businessName} can operate for about ${days} days without you.`;
}

/**
 * The single dominant status module (ruleset §27, §60, §68). It leads with the
 * practical consequence of the owner disappearing, shows the score second as
 * supporting evidence, and puts today's actual coverage beside it so the
 * abstract number and the concrete shift always agree.
 *
 * One surface, internal hierarchy — no cards inside cards (§34).
 */
export function BusinessStatus({
  autonomyDays,
  score,
  ceiling,
  weakestLink,
  openRiskCount,
  coverage,
  className,
}: BusinessStatusProps) {
  const exposed = coverage.filter((slot) => slot.ownerDependent);

  return (
    <Surface
      level="workspace"
      pad="lg"
      as="section"
      aria-label="Business continuity status"
      className={className}
    >
      <div className="grid gap-8 lg:grid-cols-5 lg:gap-12">
        {/* Consequence before score (§68). */}
        <div className="space-y-5 lg:col-span-3">
          <h2 className="text-title text-foreground text-balance">
            {autonomySentence(autonomyDays)}
          </h2>
          <p className="text-foreground-muted text-base">{weakestLink}</p>

          <div className="space-y-2 pt-1">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-foreground-muted text-sm">
                Continuity readiness
              </span>
              <span className="text-foreground text-sm font-medium tabular-nums">
                {score}%
              </span>
            </div>
            <Progress
              value={score}
              aria-label={`Continuity readiness ${score} percent`}
              className="h-2"
            />
            {ceiling > score ? (
              <p className="text-foreground-muted text-sm">
                Clearing the {openRiskCount} open{" "}
                {openRiskCount === 1 ? "risk" : "risks"} below takes you to{" "}
                <span className="text-success font-medium tabular-nums">
                  {ceiling}%
                </span>
                .
              </p>
            ) : null}
          </div>

          {/* The one dominant action on the page (§28) at the 52px size. */}
          <Button asChild size="lg" className="mt-1">
            <Link href="/dashboard/continuity">
              Review your continuity plan
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Button>
        </div>

        {/* Today's coverage: recognition over recall (§22) — the owner should
            not have to hold the shift roster in their head to read the score.
            An inset, not a second bordered card (§34). */}
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h3 className="text-foreground text-sm font-semibold">
              Coverage today
            </h3>
            {exposed.length > 0 ? (
              <span className="text-warning text-xs font-medium">
                {exposed.length} exposed
              </span>
            ) : (
              <span className="text-success text-xs font-medium">
                Fully covered
              </span>
            )}
          </div>

          <ul className="rounded-inset bg-surface-muted overflow-hidden">
            {coverage.map((slot) => (
              <li
                key={slot.id}
                className={cn(
                  "flex flex-wrap items-start justify-between gap-x-3 gap-y-1 px-4 py-3",
                  // Exception-first: only the exposed row earns emphasis (§9).
                  slot.ownerDependent && "bg-warning-soft",
                )}
              >
                <div className="min-w-0">
                  <p className="text-foreground text-sm font-medium">
                    {slot.label}
                    <span className="text-foreground-muted font-normal">
                      {" · "}
                      {slot.window}
                    </span>
                  </p>
                  <p className="text-foreground-muted text-sm">
                    {slot.assignee} · {slot.role}
                  </p>
                </div>
                {slot.ownerDependent ? (
                  <StatusBadge tone="warning">
                    <TriangleAlert className="size-3" aria-hidden />
                    Falls to you
                  </StatusBadge>
                ) : (
                  <span className="text-foreground-muted text-xs">
                    Backup: {slot.backup}
                  </span>
                )}
              </li>
            ))}
          </ul>

          {exposed.length > 0 ? (
            <p className="text-foreground-muted mt-3 text-sm">
              {exposed.map((s) => s.label).join(" and ")} has no trained backup.
              If {exposed[0]?.assignee} drops out, you are the only person who
              can cover it.
            </p>
          ) : null}
        </div>
      </div>
    </Surface>
  );
}
