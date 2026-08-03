import { Check } from "lucide-react";

import { StatusBadge } from "@/components/orion/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { PlanTier } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface SubscriptionTier {
  tier: PlanTier;
  name: string;
  price: string;
  cadence: string;
  summary: string;
  features: string[];
}

export const SUBSCRIPTION_TIERS: SubscriptionTier[] = [
  {
    tier: "essential",
    name: "Essential",
    price: "$49",
    cadence: "per month",
    summary: "Keep the day-to-day visible and a basic plan on file.",
    features: [
      "Operations overview",
      "Basic continuity plan",
      "Three partner connections",
    ],
  },
  {
    tier: "continuity",
    name: "Continuity",
    price: "$149",
    cadence: "per month",
    summary: "Coverage that activates on its own when you step away.",
    features: [
      "Advanced continuity rules",
      "Unlimited partner connections",
      "Automations",
      "Temporary permissions",
    ],
  },
  {
    tier: "legacy",
    name: "Legacy",
    price: "Custom",
    cadence: "annual agreement",
    summary: "For owners planning an exit or an ownership transition.",
    features: [
      "Succession planning",
      "Ownership transition tools",
      "Profit-sharing modeling",
      "Priority operator matching",
    ],
  },
];

interface SubscriptionCardProps extends SubscriptionTier {
  current: boolean;
  recommended?: boolean;
  selected: boolean;
  onSelect: (tier: PlanTier) => void;
}

export function SubscriptionCard({
  tier,
  name,
  price,
  cadence,
  summary,
  features,
  current,
  recommended = false,
  selected,
  onSelect,
}: SubscriptionCardProps) {
  return (
    <Card
      className={cn(
        "transition-orion h-full transition-colors",
        // Selection is one of the cases that earns a visible border. Card is
        // borderless by default, so the width has to be added explicitly —
        // `border-primary` alone would only set a colour on a 0px border.
        selected && "border-primary ring-primary/20 border-2 ring-1",
      )}
    >
      <CardContent className="flex h-full flex-col gap-5 p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h3 className="text-foreground text-base font-semibold">{name}</h3>
            <p className="text-foreground-muted text-sm">{summary}</p>
          </div>
          {current ? (
            <StatusBadge tone="primary">Current plan</StatusBadge>
          ) : recommended ? (
            <StatusBadge tone="success">Recommended</StatusBadge>
          ) : null}
        </div>

        <p className="flex items-baseline gap-1.5">
          <span className="text-foreground text-2xl font-semibold tracking-tight">
            {price}
          </span>
          <span className="text-foreground-muted text-sm">{cadence}</span>
        </p>

        <ul className="space-y-2 text-sm">
          {features.map((feature) => (
            <li key={feature} className="flex items-start gap-2">
              <Check
                className="text-primary-strong mt-0.5 size-4 shrink-0"
                aria-hidden
              />
              <span className="text-foreground-muted">{feature}</span>
            </li>
          ))}
        </ul>

        <Button
          className="mt-auto w-full"
          variant={current || selected ? "outline" : "default"}
          disabled={current}
          onClick={() => onSelect(tier)}
        >
          {current
            ? "Your plan"
            : tier === "legacy"
              ? "Talk to us"
              : `Switch to ${name}`}
        </Button>
      </CardContent>
    </Card>
  );
}
