import { ArrowRight, CircleAlert, Lock } from "lucide-react";
import Link from "next/link";

import {
  BypassActivationReview,
  type AuthorityItem,
} from "@/components/orion/bypass-activation-review";
import { LegalNote } from "@/components/orion/legal-note";
import { SectionHeader } from "@/components/orion/section-header";
import { StatusBadge, type StatusTone } from "@/components/orion/status-badge";
import { Surface } from "@/components/orion/surface";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  evaluateEvent,
  evaluateExpiration,
  evaluateQuorum,
  resolveCapabilities,
} from "@/lib/bypass/evaluate";
import { evaluateTransition, nextAction } from "@/lib/bypass/machine";
import {
  BYPASS_NOW,
  bypassPolicy,
  deathCase,
  incapacityCase,
  plannedTransferCase,
} from "@/lib/bypass/seed";
import {
  CAPABILITY_STATUS_LABELS,
  CONFIDENCE_LABELS,
  CONFIRMER_CLASS_LABELS,
  EVENT_TYPE_LABELS,
  EVENT_TYPE_QUESTION,
  EVIDENCE_STATUS_LABELS,
  EVIDENCE_TYPE_LABELS,
  FINANCIAL_INTEREST_LABELS,
  ISSUER_CLASS_LABELS,
  REQUIREMENT_LABELS,
  STATE_CONSEQUENCE,
  STATE_LABELS,
  VERIFICATION_LABELS,
  type BypassCase,
  type CapabilityStatus,
  type ResolvedCapability,
} from "@/lib/bypass/types";
import { cn, formatCurrency, lowerFirst } from "@/lib/utils";

export const metadata = { title: "Bypass" };

/**
 * Three cases, because the three paths behave differently and the differences
 * are the product: incapacity is reversible, death separates the event from
 * authority, and a planned transfer starts with a capable owner.
 */
const CASES = [
  {
    slug: "incapacity",
    label: "Temporary incapacity",
    bypassCase: incapacityCase,
  },
  { slug: "death", label: "Death", bypassCase: deathCase },
  {
    slug: "transfer",
    label: "Planned transfer",
    bypassCase: plannedTransferCase,
  },
] as const;

const CAPABILITY_TONE: Record<CapabilityStatus, StatusTone> = {
  enabled_in_orion: "success",
  prepared_by_orion: "neutral",
  pending_external_authorization: "warning",
  executed_externally: "info",
  prohibited: "neutral",
};

const AUTHORITY_EVIDENCE_TYPES = [
  "power_of_attorney",
  "executor_appointment",
  "trustee_evidence",
  "board_resolution",
  "court_order",
] as const;

const MILESTONE_STATUS_LABELS = {
  not_started: "Not started",
  in_progress: "In progress",
  blocked: "Blocked",
  done: "Done",
} as const;

const EXTERNAL_STATUS_LABELS = {
  not_started: "Not started",
  requested: "Requested",
  in_review: "In review",
  granted: "Granted",
  refused: "Refused",
  not_transferable: "Not transferable",
} as const;

/** Who may act, separated from what happened. Never merged (§65). */
function authorityItems(
  bypassCase: BypassCase,
  eventSupported: boolean,
): AuthorityItem[] {
  const instruments = bypassCase.evidence.filter(
    (e) =>
      e.status === "verified" &&
      (AUTHORITY_EVIDENCE_TYPES as readonly string[]).includes(e.type),
  );

  return [
    {
      label: `${EVENT_TYPE_LABELS[bypassCase.eventType]} established`,
      detail: eventSupported
        ? "Verified evidence from an accepted issuer supports the event."
        : "Not yet supported by verified evidence.",
      established: eventSupported,
    },
    {
      label: "Authority to manage the business",
      detail:
        instruments.length > 0
          ? `${instruments.map((e) => EVIDENCE_TYPE_LABELS[e.type]).join(", ")} verified — this governs who may act, not the event.`
          : "No instrument or court appointment has been verified. Nobody has been established as authorized to manage the company.",
      established: instruments.length > 0,
    },
    {
      label: "Authority to transfer ownership",
      detail:
        bypassCase.state === "executed_externally"
          ? "Recorded from documents executed outside Orion."
          : "Established only by documents executed outside Orion, with counsel. Orion never grants it.",
      established: bypassCase.state === "executed_externally",
    },
    ...bypassCase.externalAuthorizations.map((a) => ({
      label: `${a.counterparty} — ${lowerFirst(a.what)}`,
      detail:
        a.status === "granted"
          ? "Granted by the institution on its own terms."
          : `${EXTERNAL_STATUS_LABELS[a.status]}. Typically ${a.typicalLeadTime.toLowerCase()}.`,
      established: a.status === "granted",
    })),
  ];
}

interface Blocker {
  title: string;
  consequence: string;
  action: string;
  owner: string;
}

/** Every risk carries a named action and a named owner (§63). */
function blockers(
  bypassCase: BypassCase,
  eventConflicts: string[],
  eventMissing: string[],
  quorumMissing: string[],
): Blocker[] {
  const list: Blocker[] = [];

  for (const conflict of eventConflicts) {
    list.push({
      title: conflict,
      consequence: "The event is not established while this is unresolved.",
      action: "Obtain replacement evidence from an accepted issuer",
      owner: "Reviewer",
    });
  }
  /* Only evidence the policy marks required can block. An optional supporting
     document that is absent is not a risk, and listing it as one would train
     people to ignore this table (§9, §63). */
  for (const missing of eventMissing) {
    list.push({
      title: `Missing: ${lowerFirst(missing)}`,
      consequence: "Escalation cannot proceed past evidence.",
      action: `Request ${lowerFirst(missing)}`,
      owner: "Reviewer",
    });
  }
  for (const missing of quorumMissing) {
    list.push({
      title: "Confirmations incomplete",
      consequence: "Limited activation cannot be approved.",
      action: missing,
      owner: "Reviewer",
    });
  }
  for (const auth of bypassCase.externalAuthorizations) {
    if (!auth.blocker) continue;
    list.push({
      title: `${auth.counterparty}: ${auth.blocker}`,
      consequence: auth.what,
      action: `Follow up with ${auth.counterparty} — typically ${auth.typicalLeadTime.toLowerCase()}`,
      owner: bypassCase.objective?.legalRepresentativeName ?? "Legal contact",
    });
  }
  for (const milestone of bypassCase.objective?.milestones ?? []) {
    if (milestone.status !== "blocked") continue;
    list.push({
      title: milestone.label,
      consequence:
        "The preparation period cannot complete while this is unresolved.",
      action: `Resolve with ${milestone.owner}`,
      owner: milestone.owner,
    });
  }
  return list;
}

export default async function BypassPage({
  searchParams,
}: {
  searchParams: Promise<{ case?: string }>;
}) {
  const { case: slug } = await searchParams;
  const selected = CASES.find((c) => c.slug === slug) ?? CASES[0];
  const bypassCase = selected.bypassCase;
  const now = BYPASS_NOW;

  const event = evaluateEvent(bypassCase, bypassPolicy, now);
  const quorum = evaluateQuorum(bypassCase, bypassPolicy, now);
  const capabilities = resolveCapabilities(bypassCase, bypassPolicy, now);
  const expiry = evaluateExpiration(bypassCase, now);
  const next = nextAction(bypassCase, bypassPolicy, now);

  const enabled = capabilities.filter((c) => c.status === "enabled_in_orion");
  const pending = capabilities.filter(
    (c) => c.status === "pending_external_authorization",
  );
  const prepared = capabilities.filter((c) => c.status === "prepared_by_orion");
  const prohibited = capabilities.filter(
    (c) => c.status === "prohibited" || c.status === "executed_externally",
  );

  /* The reviewer's checklist, evaluated against the case as it stood at review
     rather than against its current state — so an approved case can still show
     what was verified before it opened. */
  const reviewDecision = evaluateTransition(
    { ...bypassCase, state: "under_review" },
    "approved_limited",
    "reviewer",
    bypassPolicy,
    now,
  );
  const requirements = (reviewDecision.rule?.requires ?? []).map((r) => ({
    met: !reviewDecision.unmet.includes(r),
    text: REQUIREMENT_LABELS[r],
  }));

  const authority = authorityItems(bypassCase, event.sufficientlySupported);
  const risks = blockers(
    bypassCase,
    event.conflicts,
    /* A supported event's remaining gaps are optional corroboration, not
       blockers — they only stop the case while it is unsupported. */
    event.sufficientlySupported ? [] : event.missingEvidence,
    quorum.missing.map((m) => m.nextAction),
  );

  const operatorName =
    bypassCase.grants[0]?.assigneeName ?? "your interim operator";

  /* Consequence before status (§68): the first sentence on the page says what
     a named person can do today, in dollars and verbs. */
  const headline =
    enabled.length > 0
      ? `${operatorName} can ${enabled
          .slice(0, 3)
          .map((c) => c.label.toLowerCase())
          .join(
            ", ",
          )}${enabled.length > 3 ? `, and ${enabled.length - 3} more` : ""}.`
      : `Nobody has gained any access to ${operatorName === "your interim operator" ? "the business" : "the business"} through this case.`;

  return (
    <div className="space-y-10">
      <SectionHeader
        as="h1"
        title="Bypass"
        description="What happens to the business if you die, cannot manage it, or decide to hand it on — and exactly where Orion's part of that ends."
      />

      <nav aria-label="Bypass cases">
        <ul className="bg-surface-muted rounded-inset flex flex-wrap gap-1 p-1">
          {CASES.map((c) => {
            const active = c.slug === selected.slug;
            return (
              <li key={c.slug}>
                <Link
                  href={`/dashboard/continuity/bypass?case=${c.slug}`}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-control flex min-h-11 items-center px-4 text-sm font-medium transition-colors",
                    active
                      ? "bg-surface text-foreground shadow-xs"
                      : "text-foreground-muted hover:text-foreground",
                  )}
                >
                  {c.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Status: consequence, then the state label, then the next action. */}
      <Surface
        level="workspace"
        pad="lg"
        as="section"
        aria-label="Case status"
        className="grid gap-8 lg:grid-cols-5 lg:gap-12"
      >
        <div className="space-y-4 lg:col-span-3">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge
              tone={
                bypassCase.state === "disputed"
                  ? "danger"
                  : enabled.length > 0
                    ? "warning"
                    : "neutral"
              }
              dot
            >
              {STATE_LABELS[bypassCase.state]}
            </StatusBadge>
            <span className="text-foreground-muted text-sm">
              {EVENT_TYPE_LABELS[bypassCase.eventType]} · reported{" "}
              {bypassCase.reportedAt.slice(0, 10)} by{" "}
              {bypassCase.reportedByName}
            </span>
          </div>

          <h2 className="text-title text-foreground text-balance">
            {STATE_CONSEQUENCE[bypassCase.state]}
          </h2>
          <p className="text-foreground-muted text-base">
            {headline}
            {pending.length > 0
              ? ` ${pending.length} more ${pending.length === 1 ? "capability is" : "capabilities are"} prepared but waiting on an outside institution.`
              : ""}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {/* Specific action labels are long by design (§23). The button base
                is `shrink-0 whitespace-nowrap`, which would push this column
                past a 390px viewport, so this one wraps and shrinks instead. */}
            <Button className="h-auto min-h-11 max-w-full shrink py-2.5 text-left whitespace-normal">
              {next.label}
              <ArrowRight className="size-4" aria-hidden />
            </Button>
          </div>
          <p className="text-foreground-muted max-w-prose text-sm">
            {next.detail}
          </p>

          <BypassActivationReview
            eventLabel={EVENT_TYPE_QUESTION[bypassCase.eventType]}
            operatorName={operatorName}
            alreadyApproved={enabled.length > 0}
            event={{
              supported: event.sufficientlySupported,
              confidence: CONFIDENCE_LABELS[event.confidence],
              explanation: event.explanation,
              missing: event.missingEvidence,
              conflicts: event.conflicts,
            }}
            quorum={{
              satisfied: quorum.satisfied,
              explanation: quorum.explanation,
              missing: quorum.missing.map((m) => m.nextAction),
              conflicts: quorum.conflicts.map((c) => c.detail),
            }}
            authority={authority}
            activation={{
              enabled: enabled.map((c) => ({
                label: c.label,
                consequence: c.consequence,
              })),
              pending: pending.map((c) => ({
                label: c.label,
                consequence: c.consequence,
              })),
              prohibitedCount: bypassPolicy.prohibitedCapabilities.length,
              endsAt: expiry.expiresAt?.slice(0, 10) ?? null,
            }}
            requirements={requirements}
          />
        </div>

        <dl className="rounded-inset bg-surface-muted space-y-4 p-5 lg:col-span-2">
          <Fact
            label="Evidence"
            value={CONFIDENCE_LABELS[event.confidence]}
            note={
              event.expiresAt
                ? `Oldest document expires ${event.expiresAt.slice(0, 10)}`
                : "No expiry set on the evidence"
            }
            warn={!event.sufficientlySupported}
          />
          <Fact
            label="Confirmations"
            value={
              quorum.satisfied
                ? "Required classes in, independently"
                : `${quorum.missing.length} still needed`
            }
            note={
              quorum.independenceSatisfied
                ? "Independence satisfied"
                : "Independence not satisfied"
            }
            warn={!quorum.satisfied}
          />
          <Fact
            label="Authority to manage"
            value={
              authority[1]!.established
                ? "Instrument verified"
                : "Not established"
            }
            note="Separate from the event itself"
            warn={!authority[1]!.established}
          />
          <Fact
            label="Outside authorization"
            value={`${bypassCase.externalAuthorizations.filter((a) => a.status === "granted").length} of ${bypassCase.externalAuthorizations.length} granted`}
            note="Banks, payroll, landlords and licensing boards decide on their own terms"
            warn={bypassCase.externalAuthorizations.some(
              (a) => a.status !== "granted",
            )}
          />
          <Fact
            label={
              bypassCase.objective
                ? "Preparation period ends"
                : "Activation ends"
            }
            value={
              bypassCase.objective?.endsAt ??
              expiry.expiresAt?.slice(0, 10) ??
              "Not activated"
            }
            note={
              expiry.daysRemaining != null
                ? `${expiry.daysRemaining} days remaining, then access closes automatically`
                : undefined
            }
          />
          <Fact
            label="Governing policy"
            value={`v${bypassCase.policyVersion} · ${bypassPolicy.entityType}`}
            note={bypassPolicy.jurisdiction}
          />
        </dl>
      </Surface>

      <LegalNote>
        Bypass opens Orion permissions the owner authorized in advance and
        prepares a transition. It does not transfer ownership, add bank
        signatories, move licenses, or create legal authority of any kind.
        Authority comes from the operating agreement, a court appointment, or
        instruments prepared with your attorney — see docs/bypass-research.md.
      </LegalNote>

      {/* Authority is a comparison task, so it is a table (§35). */}
      <section aria-label="Who may act" className="space-y-4">
        <SectionHeader
          title="Who may act"
          description="Establishing what happened and establishing who may run or sell the company are separate questions. Orion never merges them."
        />
        <Surface pad="none" className="px-2 py-2">
          <Table className="[&_td]:whitespace-normal min-w-[34rem]">
            <TableHeader>
              <TableRow>
                <TableHead scope="col" className="w-1/3">
                  Question
                </TableHead>
                <TableHead scope="col">Where it stands</TableHead>
                <TableHead scope="col" className="w-40 text-right">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {authority.map((item) => (
                <TableRow key={item.label}>
                  <TableCell className="font-medium">{item.label}</TableCell>
                  <TableCell className="text-foreground-muted">
                    {item.detail}
                  </TableCell>
                  <TableCell className="text-right">
                    <StatusBadge
                      tone={item.established ? "success" : "warning"}
                    >
                      {item.established ? "Established" : "Not established"}
                    </StatusBadge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Surface>
      </section>

      <section aria-label="Evidence" className="space-y-4">
        <SectionHeader
          title="Evidence"
          description="Only the minimum needed to decide. Orion does not request or store a diagnosis, treatment notes, or any clinical record."
        />
        <Surface pad="none" className="px-2 py-2">
          <Table className="[&_td]:whitespace-normal min-w-[34rem]">
            <TableHeader>
              <TableRow>
                <TableHead scope="col" className="w-1/4">
                  Document
                </TableHead>
                <TableHead scope="col" className="w-1/4">
                  Issuer and dates
                </TableHead>
                <TableHead scope="col" className="hidden lg:table-cell">
                  What Orion stores
                </TableHead>
                <TableHead scope="col" className="w-36 text-right">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bypassCase.evidence.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-medium">
                    {EVIDENCE_TYPE_LABELS[e.type]}
                    {e.mock ? (
                      <span className="text-foreground-faint block text-xs font-normal">
                        Illustrative mock — not verified against any registry
                      </span>
                    ) : null}
                    <span className="text-foreground-muted block max-w-prose text-xs font-normal lg:hidden">
                      {e.minimumNecessarySummary}
                    </span>
                  </TableCell>
                  <TableCell className="text-foreground-muted">
                    {e.issuerName}
                    <span className="text-foreground-faint block text-xs">
                      {ISSUER_CLASS_LABELS[e.issuerClass]}
                      {e.jurisdiction ? ` · ${e.jurisdiction}` : ""}
                    </span>
                    <span className="text-foreground-faint block text-xs tabular-nums">
                      Issued {e.issuedAt}
                      {e.expiresAt ? ` · review by ${e.expiresAt}` : ""}
                    </span>
                  </TableCell>
                  <TableCell className="text-foreground-muted hidden text-sm lg:table-cell">
                    {e.minimumNecessarySummary}
                  </TableCell>
                  <TableCell className="text-right">
                    <StatusBadge
                      tone={
                        e.status === "verified"
                          ? "success"
                          : e.status === "rejected" ||
                              e.status === "withdrawn" ||
                              e.status === "expired"
                            ? "danger"
                            : "warning"
                      }
                    >
                      {EVIDENCE_STATUS_LABELS[e.status]}
                    </StatusBadge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Surface>

        <Accordion type="single" collapsible>
          <AccordionItem value="how">
            <AccordionTrigger>
              How Orion reached &ldquo;
              {CONFIDENCE_LABELS[event.confidence].toLowerCase()}&rdquo;
            </AccordionTrigger>
            <AccordionContent>
              <ul className="text-foreground-muted space-y-2 text-sm">
                {event.explanation.map((line) => (
                  <li key={line}>{line}</li>
                ))}
                {event.conflicts.map((line) => (
                  <li key={line} className="text-warning">
                    {line}
                  </li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      <section aria-label="Confirmations" className="space-y-4">
        <SectionHeader
          title="Confirmations"
          description="Confirmers attest to what they observed, disclose what they stand to gain, and can always abstain."
        />
        <Surface pad="none" className="px-2 py-2">
          <Table className="[&_td]:whitespace-normal min-w-[34rem]">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Person</TableHead>
                <TableHead scope="col" className="hidden md:table-cell">
                  Roles
                </TableHead>
                <TableHead scope="col">What they gain</TableHead>
                <TableHead scope="col" className="hidden lg:table-cell">
                  Identity
                </TableHead>
                <TableHead scope="col" className="text-right">
                  Decision
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {quorum.received.map((r) => {
                const source = bypassCase.confirmations.find(
                  (c) => c.id === r.confirmationId,
                )!;
                return (
                  <TableRow key={r.confirmationId}>
                    <TableCell className="font-medium">
                      {r.name}
                      <span className="text-foreground-muted block text-xs font-normal">
                        {CONFIRMER_CLASS_LABELS[r.confirmerClass]}
                      </span>
                    </TableCell>
                    <TableCell className="text-foreground-muted hidden text-xs md:table-cell">
                      <span className="block">
                        Relationship: {source.relationshipRole}
                      </span>
                      {source.businessRole ? (
                        <span className="block">
                          Business: {source.businessRole}
                        </span>
                      ) : null}
                      {source.legalRole ? (
                        <span className="block">Legal: {source.legalRole}</span>
                      ) : null}
                      {source.orionRole ? (
                        <span className="block">Orion: {source.orionRole}</span>
                      ) : null}
                    </TableCell>
                    <TableCell className="text-foreground-muted text-sm">
                      {FINANCIAL_INTEREST_LABELS[r.financialInterest]}
                    </TableCell>
                    <TableCell className="text-foreground-muted hidden text-sm lg:table-cell">
                      {VERIFICATION_LABELS[r.verificationLevel]}
                      {source.attestedAt ? (
                        <span className="block text-xs">
                          {source.attestedAt.slice(0, 10)}
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell className="text-right">
                      <StatusBadge
                        tone={
                          r.decision === "confirmed" && r.counted
                            ? "success"
                            : r.decision === "declined"
                              ? "danger"
                              : "neutral"
                        }
                      >
                        {r.decision === "confirmed" && !r.counted
                          ? "Confirmed, not counted"
                          : r.decision.charAt(0).toUpperCase() +
                            r.decision.slice(1)}
                      </StatusBadge>
                      <span className="text-foreground-muted mt-1 block max-w-56 text-xs">
                        {r.reason}
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Surface>

        <div className="rounded-inset bg-surface-muted space-y-2 p-5">
          <h3 className="text-foreground text-sm font-semibold">
            {quorum.independenceSatisfied
              ? "These confirmations are independent of each other"
              : "These confirmations are not independent of each other"}
          </h3>
          <ul className="text-foreground-muted space-y-1.5 text-sm">
            {quorum.explanation.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          {quorum.conflicts.length > 0 ? (
            <ul className="space-y-1.5 pt-1 text-sm">
              {quorum.conflicts.map((c) => (
                <li
                  key={c.detail}
                  className={cn(
                    "flex items-start gap-2",
                    c.freezes ? "text-warning" : "text-foreground-muted",
                  )}
                >
                  <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>{c.detail}</span>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="flex flex-wrap gap-2 pt-2">
            <Button variant="outline">Raise a concern privately</Button>
            <Button variant="ghost">Find independent counsel</Button>
          </div>
          <p className="text-foreground-muted text-xs">
            A private concern is seen only by the reviewer and never by the
            other confirmers. Abstaining is always available and is never held
            against you.
          </p>
        </div>
      </section>

      <section aria-label="Temporary capabilities" className="space-y-4">
        <SectionHeader
          title="What is actually open"
          description="Each capability is decided on its own. There is no switch that opens all of them."
        />

        <CapabilityTable
          caption="Open in Orion right now"
          rows={enabled}
          empty="Nothing is open. No capability has been activated by this case."
        />
        {pending.length > 0 ? (
          <CapabilityTable
            caption="Prepared by Orion, waiting on an outside institution"
            rows={pending}
            empty=""
          />
        ) : null}
        {prepared.length > 0 ? (
          <CapabilityTable
            caption="Staged, not yet open"
            rows={prepared}
            empty=""
          />
        ) : null}

        <Accordion type="single" collapsible>
          <AccordionItem value="prohibited">
            <AccordionTrigger>
              <span className="flex items-center gap-2">
                <Lock className="size-4" aria-hidden />
                {prohibited.length} actions Orion will never perform
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <ul className="space-y-3">
                {prohibited.map((c) => (
                  <li key={c.capability} className="text-sm">
                    <span className="text-foreground font-medium">
                      {c.label}
                    </span>
                    <span className="text-foreground-muted block">
                      {c.consequence}
                    </span>
                  </li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <LegalNote>
          Access inside Orion is not authority outside it. Banks, payroll
          providers, landlords, insurers and licensing boards each run their own
          authorization process, and a license transfer can be refused on the
          successor&rsquo;s own qualification.
        </LegalNote>
      </section>

      <section aria-label="Transition" className="space-y-4">
        <SectionHeader
          title="Transition"
          description="A preparation period has an objective, a lead, and an end date. It is never open-ended."
        />
        {bypassCase.objective ? (
          <Surface pad="lg" className="space-y-6">
            <dl className="grid gap-6 sm:grid-cols-3">
              <Fact
                label="Objective"
                value={bypassCase.objective.label}
                note={`Started ${bypassCase.objective.startedAt}`}
              />
              <Fact
                label="Transition lead"
                value={bypassCase.objective.transitionLeadName}
                note={
                  bypassCase.objective.legalRepresentativeName
                    ? `Legal lead: ${bypassCase.objective.legalRepresentativeName}`
                    : "No legal lead named"
                }
              />
              <Fact
                label="Review and end"
                value={`Review ${bypassCase.objective.reviewAt}`}
                note={`Ends ${bypassCase.objective.endsAt}`}
              />
            </dl>

            <div className="space-y-3">
              <h3 className="text-foreground text-sm font-semibold">
                Preparation checklist
              </h3>
              <div className="rounded-inset bg-surface-muted px-2 py-2">
                <Table className="[&_td]:whitespace-normal min-w-[34rem]">
                  <TableHeader>
                    <TableRow>
                      <TableHead scope="col">Step</TableHead>
                      <TableHead scope="col">Owner</TableHead>
                      <TableHead scope="col" className="hidden sm:table-cell">
                        Due
                      </TableHead>
                      <TableHead scope="col" className="text-right">
                        Status
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bypassCase.objective.milestones.map((m) => (
                      <TableRow key={m.id}>
                        <TableCell className="font-medium">
                          {m.label}
                          {m.externalDependency ? (
                            <span className="text-foreground-muted block text-xs font-normal">
                              Depends on {m.externalDependency}
                            </span>
                          ) : null}
                        </TableCell>
                        <TableCell className="text-foreground-muted">
                          {m.owner}
                        </TableCell>
                        <TableCell className="text-foreground-muted hidden tabular-nums sm:table-cell">
                          {m.dueAt ?? "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          <StatusBadge
                            tone={
                              m.status === "done"
                                ? "success"
                                : m.status === "blocked"
                                  ? "danger"
                                  : m.status === "in_progress"
                                    ? "info"
                                    : "neutral"
                            }
                          >
                            {MILESTONE_STATUS_LABELS[m.status]}
                          </StatusBadge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-foreground text-sm font-semibold">
                Closing conditions
              </h3>
              <ul className="text-foreground-muted list-disc space-y-1.5 pl-5 text-sm">
                {bypassCase.objective.closingConditions.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <LegalNote>
                Ownership changes only when these documents are executed outside
                Orion by authorized people. Orion records the references
                afterwards; it does not sign, file, or transfer anything.
              </LegalNote>
            </div>
          </Surface>
        ) : (
          <Surface pad="lg" className="space-y-4">
            <p className="text-foreground text-sm">
              No transition objective has been set. This case is temporary
              operation only
              {expiry.expiresAt
                ? `, and it ends on ${expiry.expiresAt.slice(0, 10)}.`
                : "."}
            </p>
            <p className="text-foreground-muted text-sm">
              Setting an objective opens document, diligence and approval
              tracking. It does not change ownership and it does not extend
              anyone&rsquo;s access.
            </p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {bypassPolicy.transitionTemplates.map((t) => (
                <li
                  key={t.key}
                  className="rounded-inset bg-surface-muted flex min-h-11 items-center justify-between gap-3 px-4 py-3 text-sm"
                >
                  <span className="text-foreground font-medium">{t.label}</span>
                  <span className="text-foreground-muted shrink-0 text-xs">
                    {t.defaultDurationDays} days
                  </span>
                </li>
              ))}
            </ul>
          </Surface>
        )}
      </section>

      <section aria-label="Blockers" className="space-y-4">
        <SectionHeader
          title="Blockers"
          description="Everything standing between this case and the outcome it is preparing for."
        />
        {risks.length === 0 ? (
          <Surface pad="lg">
            <p className="text-success text-sm">
              Nothing is blocked. Every condition this case depends on is
              satisfied.
            </p>
          </Surface>
        ) : (
          <Surface pad="none" className="px-2 py-2">
            <Table className="[&_td]:whitespace-normal min-w-[34rem]">
              <TableHeader>
                <TableRow>
                  <TableHead scope="col" className="w-2/5">
                    Blocker
                  </TableHead>
                  <TableHead scope="col" className="hidden md:table-cell">
                    What it stops
                  </TableHead>
                  <TableHead scope="col" className="w-32">
                    Owner
                  </TableHead>
                  <TableHead scope="col" className="text-right">
                    Next step
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {risks.map((r) => (
                  <TableRow key={`${r.title}-${r.action}`}>
                    <TableCell className="font-medium">
                      {r.title}
                      <span className="text-foreground-muted block text-xs font-normal md:hidden">
                        {r.consequence}
                      </span>
                    </TableCell>
                    <TableCell className="text-foreground-muted hidden text-sm md:table-cell">
                      {r.consequence}
                    </TableCell>
                    <TableCell className="text-foreground-muted text-sm">
                      {r.owner}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        className="h-auto min-h-11 py-2 text-left whitespace-normal"
                      >
                        {r.action}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Surface>
        )}
      </section>

      <section aria-label="Audit trail" className="space-y-4">
        <SectionHeader
          title="Audit trail"
          description="Every consequential action, including the ones Orion refused."
        />
        <Surface pad="none" className="px-2 py-2">
          <Table className="[&_td]:whitespace-normal min-w-[34rem]">
            <TableHeader>
              <TableRow>
                <TableHead scope="col" className="w-24">
                  When
                </TableHead>
                <TableHead scope="col" className="w-44">
                  Who
                </TableHead>
                <TableHead scope="col" className="w-56">
                  What
                </TableHead>
                <TableHead scope="col" className="hidden lg:table-cell">
                  Why
                </TableHead>
                <TableHead scope="col" className="hidden w-40 sm:table-cell">
                  State
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bypassCase.audit.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="text-foreground-muted text-sm whitespace-nowrap! tabular-nums">
                    {a.at.slice(0, 10)}
                    <span className="block text-xs">{a.at.slice(11, 16)}</span>
                  </TableCell>
                  <TableCell className="font-medium">
                    {a.actorName}
                    <span className="text-foreground-muted block text-xs font-normal">
                      {a.origin === "automated" ? "Automated" : "Manual"} ·{" "}
                      {a.requestMetadata}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm">
                    {a.event}
                    <span className="text-foreground-muted block text-xs lg:hidden">
                      {a.reason}
                    </span>
                  </TableCell>
                  <TableCell className="text-foreground-muted hidden text-sm lg:table-cell">
                    {a.reason}
                  </TableCell>
                  <TableCell className="text-foreground-muted hidden text-xs sm:table-cell">
                    {a.previousState ? STATE_LABELS[a.previousState] : "—"}
                    {a.newState && a.newState !== a.previousState
                      ? ` → ${STATE_LABELS[a.newState]}`
                      : ""}
                    <span className="block">Policy v{a.policyVersion}</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Surface>
        <LegalNote>
          Prototype: audit records are held in memory and evidence verification
          is a deterministic mock. Immutable storage, signed policy versions and
          real issuer verification are named as unresolved in
          docs/bypass-security-model.md.
        </LegalNote>
      </section>
    </div>
  );
}

function CapabilityTable({
  caption,
  rows,
  empty,
}: {
  caption: string;
  rows: ResolvedCapability[];
  empty: string;
}) {
  if (rows.length === 0 && !empty) return null;
  return (
    <div className="space-y-2">
      <h3 className="text-foreground text-sm font-semibold">{caption}</h3>
      {rows.length === 0 ? (
        <Surface pad="lg">
          <p className="text-foreground-muted text-sm">{empty}</p>
        </Surface>
      ) : (
        <Surface pad="none" className="px-2 py-2">
          <Table className="[&_td]:whitespace-normal min-w-[34rem]">
            <TableHeader>
              <TableRow>
                <TableHead scope="col" className="w-2/5">
                  What the person can do
                </TableHead>
                <TableHead scope="col" className="hidden md:table-cell">
                  Source of authority
                </TableHead>
                <TableHead scope="col" className="hidden w-24 sm:table-cell">
                  Limit
                </TableHead>
                <TableHead scope="col" className="w-44 text-right">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((c) => (
                <TableRow key={c.capability}>
                  <TableCell className="font-medium">
                    {c.consequence}
                    <span className="text-foreground-muted block text-xs font-normal">
                      {c.label}
                      {c.expiresAt ? ` · ends ${c.expiresAt.slice(0, 10)}` : ""}
                    </span>
                  </TableCell>
                  <TableCell className="text-foreground-muted hidden text-xs md:table-cell">
                    {c.reason}
                  </TableCell>
                  <TableCell className="text-foreground-muted hidden text-sm tabular-nums sm:table-cell">
                    {c.limit == null ? "—" : formatCurrency(c.limit)}
                  </TableCell>
                  <TableCell className="text-right">
                    <StatusBadge tone={CAPABILITY_TONE[c.status]}>
                      {CAPABILITY_STATUS_LABELS[c.status]}
                    </StatusBadge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Surface>
      )}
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
