import Link from "next/link";
import { BadgeCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/orion/status-badge";

const skills = ["Opening & closing", "Payroll", "Vendor negotiation"];

export function OperatorPathway() {
  return (
    <section id="for-operators" className="scroll-mt-20 py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="text-primary-strong text-sm font-medium">
            For operators
          </p>
          <h2 className="text-foreground mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Operating experience should count for something.
          </h2>
          <div className="text-foreground-muted mt-6 space-y-4 text-base leading-relaxed">
            <p>
              Exceptional employees, managers, previous owners, and experienced
              operators can build a verified operating reputation on Orion —
              real assignments, real outcomes, confirmed by the businesses they
              supported.
            </p>
            <p>
              That reputation travels with you. It is how owners find you before
              a crisis, and how short coverage turns into long-term partnership,
              profit sharing, or eventual ownership.
            </p>
          </div>
          <div className="mt-8">
            <Button asChild variant="outline">
              <Link href="/dashboard/partners">See operator profiles</Link>
            </Button>
          </div>
        </div>

        {/* illustrative verified operating reputation chip */}
        <div className="bg-card border-border/80 rounded-xl border p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <span className="bg-muted text-foreground-muted flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
              MO
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-foreground text-sm font-semibold">
                  Marcus Okafor
                </p>
                <StatusBadge tone="primary">
                  <BadgeCheck className="size-3" aria-hidden />
                  Verified operator
                </StatusBadge>
              </div>
              <p className="text-foreground-muted mt-1 text-xs">
                Multi-unit general manager · 11 years operating
              </p>
            </div>
          </div>

          <dl className="border-border/70 mt-6 grid grid-cols-2 gap-4 border-t pt-6">
            <div>
              <dt className="text-foreground-muted text-xs">
                Reputation score
              </dt>
              <dd className="text-foreground mt-1 text-2xl font-semibold tracking-tight">
                96
              </dd>
            </div>
            <div>
              <dt className="text-foreground-muted text-xs">
                Businesses assisted
              </dt>
              <dd className="text-foreground mt-1 text-2xl font-semibold tracking-tight">
                14
              </dd>
            </div>
          </dl>

          <div className="mt-6">
            <p className="text-foreground-muted text-xs">Verified skills</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {skills.map((skill) => (
                <StatusBadge key={skill} tone="neutral">
                  {skill}
                </StatusBadge>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
