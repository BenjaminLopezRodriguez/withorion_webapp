import { CalendarClock, CircleAlert, UserRound, Wallet } from "lucide-react";

import { StatusBadge, type StatusTone } from "@/components/orion/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  PLAN_STATE_LABELS,
  type ContinuityScenario,
  type PermissionKey,
  type PermissionLevel,
  type PlanState,
} from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";

/** Tested is the only state that earns the affirmative tone (§48, §61). */
const STATE_TONE: Record<PlanState, StatusTone> = {
  not_set_up: "warning",
  draft: "warning",
  ready: "primary",
  tested: "success",
  active: "success",
};

export const PERMISSION_LABELS: Record<PermissionKey, string> = {
  view_finances: "View finances",
  approve_expenses: "Approve expenses",
  manage_payroll: "Manage payroll",
  issue_refunds: "Issue refunds",
  schedule_staff: "Schedule staff",
  contact_vendors: "Contact vendors",
  sign_contracts: "Sign contracts",
};

export const PERMISSION_LEVEL_LABELS: Record<PermissionLevel, string> = {
  none: "No access",
  view: "View only",
  limited: "Limited",
  full: "Full",
};

/**
 * Authority is stated as capability plus ceiling, never as a bare toggle
 * (docs/ux-research-2026.md §2, B1). "Limited" alone tells the owner nothing.
 */
export const PERMISSION_LEVEL_HINTS: Record<PermissionLevel, string> = {
  none: "Cannot see or do this",
  view: "Can look, cannot change anything",
  limited: "Can act up to the scenario's spend limit",
  full: "Can act without a ceiling",
};

/** Lists what the operator can actually do, strongest capability first. */
function grantedCapabilities(
  permissions: Partial<Record<PermissionKey, PermissionLevel>>,
) {
  const order: PermissionLevel[] = ["full", "limited", "view"];
  return Object.entries(permissions)
    .filter(([, level]) => level && level !== "none")
    .sort(([, a], [, b]) => order.indexOf(a) - order.indexOf(b))
    .map(
      ([key, level]) =>
        `${PERMISSION_LABELS[key as PermissionKey]} (${PERMISSION_LEVEL_LABELS[
          level
        ].toLowerCase()})`,
    );
}

interface ContinuityScenarioCardProps {
  scenario: ContinuityScenario;
  partnerName: string | null;
  selected?: boolean;
  onSelect?: (key: ContinuityScenario["key"]) => void;
  className?: string;
}

export function ContinuityScenarioCard({
  scenario,
  partnerName,
  selected = false,
  onSelect,
  className,
}: ContinuityScenarioCardProps) {
  const configured = scenario.state !== "not_set_up";

  /* One structure for every state — the badge, the "if this happens today"
     block, and the footer sit in the same place regardless (§32, Gestalt
     similarity). Previously configured and unconfigured cards had different
     internal layouts and badge positions. */
  const body = (
    <CardContent className="flex h-full flex-col gap-4 px-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <p className="text-foreground text-sm font-medium">{scenario.name}</p>
          <p className="text-foreground-muted text-sm">{scenario.trigger}</p>
        </div>
        <StatusBadge
          tone={STATE_TONE[scenario.state]}
          dot={scenario.state === "tested" || scenario.state === "active"}
        >
          {PLAN_STATE_LABELS[scenario.state]}
        </StatusBadge>
      </div>

      {/* Rehearsal framing, not settings framing: show the world state this
          produces before anything is armed. See docs/ux-research-2026.md §9. */}
      <div className="border-border space-y-2 border-t pt-3 text-sm">
        <p className="text-foreground-muted text-xs font-medium">
          If this happens today
        </p>
        <dl className="space-y-2">
          <div className="flex items-start gap-2">
            <UserRound
              className="text-foreground-muted mt-0.5 size-4 shrink-0"
              aria-hidden
            />
            <dt className="sr-only">Assigned operator</dt>
            <dd className="text-foreground">
              {partnerName
                ? `${partnerName} takes over`
                : "Nobody takes over — the shop depends on you"}
            </dd>
          </div>
          <div className="flex items-start gap-2">
            <CalendarClock
              className="text-foreground-muted mt-0.5 size-4 shrink-0"
              aria-hidden
            />
            <dt className="sr-only">Duration</dt>
            <dd className="text-foreground">{scenario.duration}</dd>
          </div>
          {configured ? (
            <div className="flex items-start gap-2">
              <Wallet
                className="text-foreground-muted mt-0.5 size-4 shrink-0"
                aria-hidden
              />
              <dt className="sr-only">Spend ceiling</dt>
              {/* Capability plus ceiling, never a bare grant (B1). */}
              <dd className="text-foreground">
                Can approve up to {formatCurrency(scenario.spendLimit)} without
                you
              </dd>
            </div>
          ) : null}
          {configured ? (
            <div>
              <dt className="text-foreground-muted text-xs">They can</dt>
              <dd className="text-foreground">
                {grantedCapabilities(scenario.permissions).join(", ") ||
                  "Nothing — no permissions granted"}
              </dd>
            </div>
          ) : null}
          <div>
            <dt className="text-foreground-muted text-xs">Orion notifies</dt>
            <dd className="text-foreground">
              {scenario.notifications.join(", ") || "No one"}
            </dd>
          </div>
        </dl>
      </div>

      {scenario.blockers.length > 0 ? (
        <div className="border-border space-y-1.5 border-t pt-3">
          <p className="text-foreground-muted text-xs font-medium">
            What would still need you
          </p>
          <ul className="space-y-1">
            {scenario.blockers.map((b) => (
              <li key={b} className="flex items-start gap-2 text-sm">
                <CircleAlert
                  className="text-warning mt-0.5 size-3.5 shrink-0"
                  aria-hidden
                />
                <span className="text-foreground/80">{b}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Time as a first-class object (§62): tested-when, review-when. */}
      <div className="border-border text-foreground-muted mt-auto flex flex-wrap gap-x-4 gap-y-1 border-t pt-3 text-xs">
        <span>
          {scenario.lastTestedAt
            ? `Last tested ${scenario.lastTestedAt}`
            : "Never tested"}
        </span>
        <span>
          {scenario.nextReviewAt
            ? `Next review ${scenario.nextReviewAt}`
            : "No review scheduled"}
        </span>
      </div>

      {!configured ? (
        <Button variant="outline" className="w-full sm:w-auto">
          Set up {scenario.name.toLowerCase()}
        </Button>
      ) : null}
    </CardContent>
  );

  const shell = cn(
    "h-full shadow-xs transition-shadow",
    selected && "ring-primary ring-2",
    !configured && "border-dashed",
    className,
  );

  if (!onSelect) return <Card className={shell}>{body}</Card>;

  return (
    <Card
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      onClick={() => onSelect(scenario.key)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(scenario.key);
        }
      }}
      className={cn(
        shell,
        "focus-visible:ring-ring cursor-pointer text-left hover:shadow-sm focus-visible:ring-2 focus-visible:outline-none",
      )}
    >
      {body}
    </Card>
  );
}
