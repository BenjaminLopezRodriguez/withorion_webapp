import { ArrowRight, Plus } from "lucide-react";
import Link from "next/link";

import { AbsenceDrill } from "@/components/orion/absence-drill";
import { ContinuityChecklist } from "@/components/orion/continuity-checklist";
import { ContinuityRuleBuilder } from "@/components/orion/continuity-rule-builder";
import {
  ContinuityScenarioCard,
  PERMISSION_LABELS,
  PERMISSION_LEVEL_LABELS,
} from "@/components/orion/continuity-scenario-card";
import { LegalNote } from "@/components/orion/legal-note";
import { PermissionMatrix } from "@/components/orion/permission-matrix";
import { SectionHeader } from "@/components/orion/section-header";
import { StatusBadge } from "@/components/orion/status-badge";
import { Button } from "@/components/ui/button";
import { Surface } from "@/components/orion/surface";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  continuityChecklist,
  continuityPlan,
  drillHistory,
  emergencyContacts,
  partnerById,
  rules,
  scenarios,
} from "@/lib/mock-data";
import {
  PLAN_STATE_LABELS,
  PLAN_STATE_MEANING,
  type ContactRole,
  type PermissionKey,
  type PermissionLevel,
} from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";

export const metadata = { title: "Continuity" };

const NOW = new Date("2026-08-02T15:00:00-07:00");

const CONTACT_ROLE_LABELS: Record<ContactRole, string> = {
  family: "Family",
  attorney: "Attorney",
  accountant: "Accountant",
  insurance: "Insurance",
  primary_partner: "Primary partner",
  backup_partner: "Backup partner",
};

/** The scenario the access matrix and the drill both operate on. */
const baseline = scenarios.find((s) => s.key === "short_absence")!;

function daysSince(iso: string) {
  return Math.round(
    (NOW.getTime() - new Date(`${iso}T00:00:00-07:00`).getTime()) / 86_400_000,
  );
}

function capabilitySentences(
  permissions: Partial<Record<PermissionKey, PermissionLevel>>,
) {
  return Object.entries(permissions)
    .filter(([, level]) => level && level !== "none")
    .map(
      ([key, level]) =>
        `${PERMISSION_LABELS[key as PermissionKey]} — ${PERMISSION_LEVEL_LABELS[level].toLowerCase()}`,
    );
}

export default function ContinuityPage() {
  const primaryOperator = partnerById(continuityPlan.primaryOperatorId);
  const secondaryOperator = partnerById(continuityPlan.secondaryOperatorId);
  const baselineOperator = partnerById(baseline.assignedPartnerId);
  const lastDrill =
    drillHistory.find((d) => d.scenarioKey === baseline.key) ?? null;
  const reviewAge = daysSince(continuityPlan.lastReviewedAt);
  const untested = scenarios.filter(
    (s) => s.state === "ready" || s.state === "draft",
  ).length;
  const unset = scenarios.filter((s) => s.state === "not_set_up").length;

  /* Incomplete records first — the exceptions are the reason to look (§13). */
  const contacts = [...emergencyContacts].sort(
    (a, b) => (!a.name || !a.phone ? 0 : 1) - (!b.name || !b.phone ? 0 : 1),
  );

  return (
    <div className="space-y-10">
      <SectionHeader
        as="h1"
        title="Continuity"
        description="Define how your business should operate when you are unavailable — then rehearse it."
        action={
          /* Scenarios cover absence. Bypass covers the cases where you are not
             coming back this week, or at all — a different workflow with a
             different evidence bar, so it gets its own page (§36). */
          <Button asChild variant="outline">
            <Link href="/dashboard/continuity/bypass">
              Plan for death or incapacity
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Button>
        }
      />

      {/* Plan state before configuration surfaces. Saving is not activating and
          documented is not tested (§48, §67). One rounded continuity workspace
          holding plan state, confidence, the drill action and the operator
          facts — not four bordered cards joined together. */}
      <Surface
        level="workspace"
        pad="lg"
        as="section"
        aria-label="Plan status"
        className="grid gap-8 lg:grid-cols-5 lg:gap-12"
      >
        <div className="space-y-4 lg:col-span-3">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge tone="success" dot>
              {PLAN_STATE_LABELS[baseline.state]}
            </StatusBadge>
            <span className="text-foreground-muted text-sm">
              Short absence · your default plan
            </span>
          </div>
          <h2 className="text-title text-foreground text-balance">
            {PLAN_STATE_MEANING[baseline.state]}
          </h2>
          <p className="text-foreground-muted text-base">
            {untested} other {untested === 1 ? "scenario is" : "scenarios are"}{" "}
            configured but never rehearsed, and {unset}{" "}
            {unset === 1 ? "is" : "are"} not set up at all.
          </p>

          <AbsenceDrill
            scenario={baseline}
            operatorName={baselineOperator?.name ?? "your operator"}
            grantedCapabilities={capabilitySentences(baseline.permissions)}
            lastResult={lastDrill}
          />
        </div>

        {/* Time is a first-class object (§62) — every fact carries its date
            and its staleness, not a bare string. An inset, not a card. */}
        <dl className="rounded-inset bg-surface-muted space-y-4 p-5 lg:col-span-2">
          <Fact
            label="Primary operator"
            value={primaryOperator?.name ?? "Unassigned"}
            note={primaryOperator ? "Available within 24 hours" : undefined}
          />
          <Fact
            label="Secondary operator"
            value={secondaryOperator?.name ?? "Unassigned"}
            note={secondaryOperator ? "Two days per week" : undefined}
          />
          <Fact
            label="Documentation"
            value={continuityPlan.documentationStatus}
          />
          <Fact label="Automation" value={continuityPlan.automationStatus} />
          <Fact
            label="Last reviewed"
            value={continuityPlan.lastReviewedAt}
            note={`${reviewAge} days ago${reviewAge > 60 ? " — overdue" : ""}`}
            warn={reviewAge > 60}
          />
        </dl>
      </Surface>

      <LegalNote>
        Orion coordinates operations and controls access inside Orion. It does
        not grant legal authority over your business, and it is not a law firm
        or a substitute for advice from one. Authority to act for an entity
        comes from its operating agreement, corporate resolutions, or documents
        prepared with your attorney.
      </LegalNote>

      <section aria-label="Continuity scenarios" className="space-y-4">
        <SectionHeader
          title="Scenarios"
          description="Each scenario decides who runs the business, for how long, and with what access."
        />
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {scenarios.map((scenario) => (
            <li key={scenario.key}>
              <ContinuityScenarioCard
                scenario={scenario}
                partnerName={
                  partnerById(scenario.assignedPartnerId)?.name ?? null
                }
              />
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Access matrix" className="space-y-4">
        <SectionHeader
          title="What your operator can do"
          description="Access inside Orion, scoped to one scenario and one time window."
        />
        <PermissionMatrix
          initial={baseline.permissions}
          scope={{
            scenarioName: baseline.name,
            operatorName: baselineOperator?.name ?? "your operator",
            duration: baseline.duration,
            ceiling: formatCurrency(baseline.spendLimit),
          }}
        />
        <LegalNote>
          These levels govern Orion only. Banks, payroll providers, landlords,
          insurers, and licensing boards each require their own authorization
          and can take days to accept it — arrange those in advance.
        </LegalNote>
      </section>

      <section aria-label="Automatic triggers" className="space-y-4">
        <SectionHeader
          title="Automatic triggers"
          description="Decide what happens on its own, so coverage does not depend on you asking for help."
        />
        <ContinuityRuleBuilder initialRules={rules} />
      </section>

      {/* Comparison task → table, not six ragged cards (§35). */}
      <section aria-label="Emergency contacts" className="space-y-4">
        <SectionHeader
          title="Emergency contacts"
          description="The people your operator can reach when a decision is bigger than the shop."
        />
        <Surface pad="none" className="px-2 py-2">
          <div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Role</TableHead>
                  <TableHead scope="col">Name</TableHead>
                  <TableHead scope="col" className="hidden sm:table-cell">
                    Phone
                  </TableHead>
                  <TableHead scope="col" className="hidden lg:table-cell">
                    Email
                  </TableHead>
                  <TableHead scope="col" className="text-right">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contacts.map((contact) => {
                  const missing = [
                    !contact.name && "name",
                    !contact.phone && "phone number",
                  ].filter((v): v is string => Boolean(v));
                  return (
                    <TableRow key={contact.id}>
                      <TableCell className="text-foreground-muted">
                        {CONTACT_ROLE_LABELS[contact.role]}
                      </TableCell>
                      <TableCell className="font-medium">
                        {contact.name || (
                          <span className="text-foreground-muted font-normal">
                            Not added
                          </span>
                        )}
                        {contact.organization ? (
                          <span className="text-foreground-muted block text-xs font-normal">
                            {contact.organization}
                          </span>
                        ) : null}
                        <span className="text-foreground-muted block text-xs font-normal sm:hidden">
                          {contact.phone || "No phone number"}
                        </span>
                      </TableCell>
                      <TableCell className="text-foreground-muted hidden tabular-nums sm:table-cell">
                        {contact.phone || "—"}
                      </TableCell>
                      <TableCell className="text-foreground-muted hidden break-all lg:table-cell">
                        {contact.email || "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        {missing.length > 0 ? (
                          <Button variant="outline">
                            <Plus className="size-4" aria-hidden />
                            Add {missing.join(" and ")}
                            <span className="sr-only">
                              {" "}
                              for the{" "}
                              {CONTACT_ROLE_LABELS[
                                contact.role
                              ].toLowerCase()}{" "}
                              contact
                            </span>
                          </Button>
                        ) : (
                          <StatusBadge tone="success">Complete</StatusBadge>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Surface>
      </section>

      <section aria-label="Setup checklist" className="space-y-4">
        <SectionHeader
          title="Setup checklist"
          description="The steps that move readiness up the fastest."
          action={
            <Button asChild variant="outline">
              <Link href="/dashboard/operations">
                See readiness breakdown
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          }
        />
        <ContinuityChecklist items={continuityChecklist} />
      </section>
    </div>
  );
}

function Fact({
  label,
  value,
  note,
  warn = false,
}: {
  label: string;
  value: string;
  note?: string;
  warn?: boolean;
}) {
  return (
    <div className="space-y-0.5">
      <dt className="text-foreground-muted text-xs">{label}</dt>
      <dd className="text-foreground text-sm font-medium">{value}</dd>
      {note ? (
        <dd
          className={cn(
            "text-xs",
            warn ? "text-warning" : "text-foreground-muted",
          )}
        >
          {note}
        </dd>
      ) : null}
    </div>
  );
}
