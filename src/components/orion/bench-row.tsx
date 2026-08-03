"use client";

import { ArrowRight, CircleAlert } from "lucide-react";

import { StatusBadge } from "@/components/orion/status-badge";
import { TrustProgress } from "@/components/orion/trust-progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { TrustStage } from "@/lib/types";
import { cn, initials, lowerFirst } from "@/lib/utils";

export interface BenchPerson {
  id: string;
  name: string;
  role: string;
  /** Where this person comes from — internal staff or the partner network. */
  source: "internal" | "partner";
  stage: TrustStage;
  /**
   * Concrete, checkable facts. Ruleset §61: never "trusted" or "ready" without
   * the evidence that earned it.
   */
  evidence: string[];
  /** Named capability gaps — "not ready" must always say what is missing. */
  gaps: string[];
  /** The single next thing that moves this relationship forward (§23, §63). */
  nextAction: string;
  availability: string;
}

interface BenchRowProps {
  person: BenchPerson;
  onAction: (person: BenchPerson) => void;
  onOpen?: (person: BenchPerson) => void;
  className?: string;
}

/**
 * One row per person on the coverage bench, internal and external side by side.
 * Internal employees are first-class operator candidates (§66) and are shown in
 * the same shape as partners so the owner can compare them directly (§35).
 */
export function BenchRow({
  person,
  onAction,
  onOpen,
  className,
}: BenchRowProps) {
  return (
    <div
      className={cn(
        "hover:bg-surface-muted/60 transition-orion flex gap-4 p-5 sm:gap-5 sm:p-6",
        className,
      )}
    >
      <Avatar className="size-10 shrink-0">
        <AvatarFallback className="text-xs">
          {initials(person.name)}
        </AvatarFallback>
      </Avatar>

      {/* Avatar stays beside the content at every width; only the action column
          drops below on small screens — mobile is laid out, not just stacked. */}
      <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {onOpen ? (
              <button
                type="button"
                onClick={() => onOpen(person)}
                className="text-foreground hover:text-primary-strong min-h-control-md inline-flex items-center text-sm font-semibold underline-offset-4 hover:underline"
              >
                {person.name}
              </button>
            ) : (
              <span className="text-foreground text-sm font-semibold">
                {person.name}
              </span>
            )}
            <span className="text-foreground-muted text-sm">{person.role}</span>
            <StatusBadge
              tone={person.source === "internal" ? "primary" : "neutral"}
            >
              {person.source === "internal" ? "Your team" : "Partner network"}
            </StatusBadge>
          </div>

          {/* The relationship ladder, always visible — coverage is earned. */}
          <div className="max-w-sm">
            <TrustProgress stage={person.stage} compact />
          </div>

          <ul className="text-foreground-muted space-y-1 text-sm">
            {person.evidence.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>

          {person.gaps.length > 0 ? (
            <p className="text-foreground/80 flex items-start gap-1.5 text-sm">
              <CircleAlert
                className="text-warning mt-0.5 size-3.5 shrink-0"
                aria-hidden
              />
              <span>Cannot yet: {lowerFirst(person.gaps.join(", "))}</span>
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 sm:w-56 sm:items-end">
          <p className="text-foreground-muted text-xs sm:text-right">
            {person.availability}
          </p>
          {/* One primary action per person (§28), naming its outcome (§23). */}
          <Button
            variant="outline"
            onClick={() => onAction(person)}
            className="w-full sm:w-auto"
          >
            {person.nextAction}
            <ArrowRight className="size-3.5" aria-hidden />
          </Button>
        </div>
      </div>
    </div>
  );
}
