import { UserPlus } from "lucide-react";

import { TrustProgress } from "@/components/orion/trust-progress";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { PartnerProfile as Profile, TrustStage } from "@/lib/types";
import { cn, lowerFirst } from "@/lib/utils";

const weekday = new Intl.DateTimeFormat("en-US", {
  weekday: "narrow",
  timeZone: "UTC",
});
const dayNum = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  timeZone: "UTC",
});
const fullDate = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

function Block({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-2">
      <h3 className="text-foreground text-sm font-semibold">{title}</h3>
      {children}
    </section>
  );
}

interface PartnerProfileProps {
  partner: Profile;
  stage: TrustStage;
  connected: boolean;
  onConnect: () => void;
  className?: string;
}

export function PartnerProfile({
  partner,
  stage,
  connected,
  onConnect,
  className,
}: PartnerProfileProps) {
  return (
    <div className={cn("space-y-5", className)}>
      <TrustProgress stage={stage} />

      <p className="text-foreground-muted text-sm">{partner.bio}</p>

      {/* Every score states what it is computed from and what it cannot see —
          ruleset §59, §64, §68. A bare percentage is not an explanation. */}
      <dl className="space-y-3 text-sm">
        <div>
          <dt className="text-foreground font-medium">
            {partner.compatibilityScore}% fit for your business
          </dt>
          <dd className="text-foreground-muted">
            Based on {lowerFirst(partner.compatibilityBasis)}.
          </dd>
          <dd className="text-foreground-muted">
            Orion does not know: {lowerFirst(partner.compatibilityUnknowns)}.
          </dd>
        </div>
        <div>
          <dt className="text-foreground font-medium">
            Reputation {partner.reputationScore}
          </dt>
          <dd className="text-foreground-muted">
            Computed from {lowerFirst(partner.reputationBasis)}.
          </dd>
        </div>
      </dl>
      <p className="text-foreground-muted text-xs">
        Orion ranks and summarizes. It never decides that someone is qualified
        to run your business — that decision stays with you.
      </p>

      <Separator />

      <Block title="Operating history">
        <ul className="space-y-2">
          {partner.operatingHistory.map((h) => (
            <li key={`${h.org}-${h.period}`} className="text-sm">
              <span className="text-foreground font-medium">{h.role}</span>
              <span className="text-foreground-muted"> · {h.org}</span>
              <span className="text-foreground-muted block text-xs">
                {h.period}
              </span>
            </li>
          ))}
        </ul>
      </Block>

      <Separator />

      <Block
        title={`Demonstrated on ${partner.businessesAssisted} assignments`}
      >
        <ul className="flex flex-wrap gap-1.5">
          {partner.verifiedSkills.map((s) => (
            <li
              key={s}
              className="bg-muted text-foreground-muted rounded-md px-2 py-0.5 text-xs"
            >
              {s}
            </li>
          ))}
        </ul>
      </Block>

      <Separator />

      <Block title="References">
        <ul className="space-y-3">
          {partner.references.map((r) => (
            <li key={r.name}>
              <blockquote className="border-primary/30 text-foreground border-l-2 pl-3 text-sm">
                “{r.quote}”
              </blockquote>
              <p className="text-foreground-muted mt-1 pl-3 text-xs">
                {r.name} · {r.role}
              </p>
            </li>
          ))}
        </ul>
      </Block>

      <Separator />

      <Block title="Business types supported">
        <p className="text-foreground-muted text-sm">
          {partner.businessTypesSupported.join(" · ")}
        </p>
      </Block>

      <Separator />

      <Block title="Previous temporary assignments">
        <ul className="space-y-2">
          {partner.previousAssignments.map((a) => (
            <li key={a.business} className="text-sm">
              <span className="text-foreground font-medium">{a.business}</span>
              <span className="text-foreground-muted"> · {a.duration}</span>
              <span className="text-foreground-muted block text-xs">
                {a.outcome}
              </span>
            </li>
          ))}
        </ul>
      </Block>

      <Separator />

      <Block title="Next 14 days">
        <ul className="flex flex-wrap gap-1">
          {partner.availabilityDays.map((d) => {
            const date = new Date(`${d.date}T00:00:00Z`);
            return (
              <li key={d.date}>
                <span
                  title={`${fullDate.format(date)} — ${d.available ? "available" : "unavailable"}`}
                  className={cn(
                    "flex w-8 flex-col items-center rounded-md border py-1 text-[10px] leading-tight",
                    d.available
                      ? "border-primary/20 bg-primary-soft text-primary-strong"
                      : "border-border bg-muted text-foreground-muted",
                  )}
                >
                  <span aria-hidden>{weekday.format(date)}</span>
                  <span className="tabular-nums" aria-hidden>
                    {dayNum.format(date)}
                  </span>
                  <span className="sr-only">
                    {fullDate.format(date)}:{" "}
                    {d.available ? "available" : "unavailable"}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </Block>

      <Separator />

      <Block title="Mutual connections">
        <p className="text-foreground-muted text-sm">
          {partner.mutualConnections.length > 0
            ? partner.mutualConnections.join(" · ")
            : "No mutual connections yet."}
        </p>
      </Block>

      <Button onClick={onConnect} disabled={connected} className="w-full">
        <UserPlus aria-hidden />
        {connected ? "Connected" : `Connect with ${partner.name.split(" ")[0]}`}
      </Button>
    </div>
  );
}
