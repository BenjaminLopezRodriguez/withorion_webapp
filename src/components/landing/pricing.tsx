import Link from "next/link";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/orion/status-badge";
import { cn } from "@/lib/utils";

const plans = [
  {
    name: "Essential",
    price: "$49",
    cadence: "/mo",
    description: "See how the business runs and cover the basics.",
    features: [
      "Operations overview",
      "Basic Continuity plan",
      "Three partner connections",
    ],
    cta: "Start with Essential",
    popular: false,
  },
  {
    name: "Continuity",
    price: "$149",
    cadence: "/mo",
    description: "Full coverage for owners who need to be able to step away.",
    features: [
      "Advanced Continuity rules",
      "Unlimited partner connections",
      "Automations",
      "Temporary permissions",
    ],
    cta: "Choose Continuity",
    popular: true,
  },
  {
    name: "Legacy",
    price: "Custom",
    cadence: "",
    description: "For transitions of ownership, not just coverage.",
    features: [
      "Succession planning",
      "Ownership transition tools",
      "Profit-sharing modeling",
      "Priority operator matching",
    ],
    cta: "Talk to us",
    popular: false,
  },
];

export function Pricing() {
  return (
    <section
      id="pricing"
      className="border-border/70 bg-muted/30 scroll-mt-20 border-y py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <h2 className="text-foreground max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Pricing
        </h2>
        <p className="text-foreground-muted mt-4 max-w-prose">
          Start with visibility. Add Continuity when the business is ready to
          run without you.
        </p>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                "bg-card border-border/80 flex flex-col rounded-xl border p-6 shadow-sm",
                plan.popular && "ring-primary/40 ring-2",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-foreground text-base font-semibold tracking-tight">
                  {plan.name}
                </h3>
                {plan.popular ? (
                  <StatusBadge tone="primary">Most popular</StatusBadge>
                ) : null}
              </div>

              <p className="mt-4">
                <span className="text-foreground text-3xl font-semibold tracking-tight">
                  {plan.price}
                </span>
                {plan.cadence ? (
                  <span className="text-foreground-muted text-sm">
                    {plan.cadence}
                  </span>
                ) : null}
              </p>
              <p className="text-foreground-muted mt-2 text-sm leading-relaxed">
                {plan.description}
              </p>

              <ul className="mt-6 flex-1 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check
                      className="text-primary-strong mt-0.5 size-4 shrink-0"
                      aria-hidden
                    />
                    <span className="text-foreground text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                asChild
                className="mt-8"
                variant={plan.popular ? "default" : "outline"}
              >
                <Link href="/dashboard">{plan.cta}</Link>
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
