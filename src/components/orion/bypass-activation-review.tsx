"use client";

import {
  ArrowRight,
  Check,
  CircleAlert,
  ShieldQuestion,
  X,
} from "lucide-react";
import { useState } from "react";

import { LegalNote } from "@/components/orion/legal-note";
import { StatusBadge } from "@/components/orion/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";

/**
 * There is no single red button (spec §"No single red button"). Activation is
 * reached by walking six stages in order, each of which shows the evidence
 * behind it, and the last of which refuses with reasons rather than a disabled
 * control with no explanation.
 *
 * Deliberately mirrors AbsenceDrill's interaction model — same dialog, same
 * progress rail, same back/next — so continuity rehearsal and bypass review
 * feel like one product (§32).
 */
const STAGES = [
  {
    key: "event",
    title: "Event",
    question: "What is claimed to have happened?",
  },
  {
    key: "evidence",
    title: "Evidence",
    question: "What establishes it, and what is still missing?",
  },
  {
    key: "confirmations",
    title: "Confirmations",
    question: "Who confirmed, and are they independent of each other?",
  },
  {
    key: "authority",
    title: "Authority",
    question: "Who may actually act for the business?",
  },
  {
    key: "preview",
    title: "Preview",
    question: "Exactly what would open, for whom, and for how long?",
  },
  {
    key: "decide",
    title: "Decision",
    question: "Is every condition met?",
  },
] as const;

export interface AuthorityItem {
  label: string;
  detail: string;
  established: boolean;
}

export interface CapabilityLine {
  label: string;
  consequence: string;
}

export interface ActivationReviewProps {
  eventLabel: string;
  operatorName: string;
  /** True when this case has already been approved — the walkthrough is a record. */
  alreadyApproved: boolean;
  event: {
    supported: boolean;
    confidence: string;
    explanation: string[];
    missing: string[];
    conflicts: string[];
  };
  quorum: {
    satisfied: boolean;
    explanation: string[];
    missing: string[];
    conflicts: string[];
  };
  authority: AuthorityItem[];
  activation: {
    enabled: CapabilityLine[];
    pending: CapabilityLine[];
    prohibitedCount: number;
    endsAt: string | null;
  };
  /** One line per transition requirement, already evaluated on the server. */
  requirements: { met: boolean; text: string }[];
}

function Line({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-sm">
      {ok ? (
        <Check className="text-success mt-0.5 size-4 shrink-0" aria-hidden />
      ) : (
        <CircleAlert
          className="text-warning mt-0.5 size-4 shrink-0"
          aria-hidden
        />
      )}
      <span className="text-foreground/85">{children}</span>
      <span className="sr-only">{ok ? " — met" : " — not met"}</span>
    </li>
  );
}

export function BypassActivationReview(props: ActivationReviewProps) {
  const {
    eventLabel,
    operatorName,
    alreadyApproved,
    event,
    quorum,
    authority,
    activation,
    requirements,
  } = props;

  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  const stage = STAGES[step]!;
  const isLast = step === STAGES.length - 1;
  const unmet = requirements.filter((r) => !r.met);

  const bodies: Record<(typeof STAGES)[number]["key"], React.ReactNode> = {
    event: (
      <div className="space-y-3 text-sm">
        <p className="text-foreground">{eventLabel}</p>
        <p className="text-foreground-muted">
          Reporting an event never changes access on its own. It only starts the
          request for evidence.
        </p>
      </div>
    ),
    evidence: (
      <div className="space-y-3">
        <StatusBadge tone={event.supported ? "success" : "warning"}>
          {event.confidence}
        </StatusBadge>
        <ul className="space-y-2">
          {event.explanation.map((line) => (
            <Line key={line} ok={!line.startsWith("Still needed")}>
              {line}
            </Line>
          ))}
          {event.conflicts.map((line) => (
            <Line key={line} ok={false}>
              {line}
            </Line>
          ))}
        </ul>
        <LegalNote>
          Orion stores a dated statement about the ability to manage business
          affairs. It does not store, request, or display a diagnosis.
        </LegalNote>
      </div>
    ),
    confirmations: (
      <div className="space-y-3">
        <StatusBadge tone={quorum.satisfied ? "success" : "warning"}>
          {quorum.satisfied
            ? "Required classes in, independently"
            : "Not yet independent"}
        </StatusBadge>
        <ul className="space-y-2">
          {quorum.explanation.map((line) => (
            <Line
              key={line}
              ok={!line.includes("not met") && !line.includes("still needed")}
            >
              {line}
            </Line>
          ))}
          {quorum.conflicts.map((line) => (
            <Line key={line} ok={false}>
              {line}
            </Line>
          ))}
        </ul>
      </div>
    ),
    authority: (
      <div className="space-y-3">
        <ul className="space-y-2">
          {authority.map((item) => (
            <Line key={item.label} ok={item.established}>
              <span className="text-foreground font-medium">{item.label}</span>
              {" — "}
              {item.detail}
            </Line>
          ))}
        </ul>
        <LegalNote>
          Confirming an event is not the same as holding authority. Authority
          comes from the operating agreement, a court appointment, or an
          instrument prepared with your attorney.
        </LegalNote>
      </div>
    ),
    preview: (
      <div className="space-y-3">
        <p className="text-foreground text-sm">
          {activation.enabled.length === 0
            ? `Nothing would open for ${operatorName}.`
            : `${operatorName} would be able to:`}
        </p>
        <ul className="space-y-1.5">
          {activation.enabled.map((c) => (
            <Line key={c.label} ok>
              {c.consequence}
            </Line>
          ))}
        </ul>
        {activation.pending.length > 0 ? (
          <>
            <p className="text-foreground-muted text-sm">
              Prepared, but not usable until an outside institution agrees:
            </p>
            <ul className="space-y-1.5">
              {activation.pending.map((c) => (
                <Line key={c.label} ok={false}>
                  {c.consequence}
                </Line>
              ))}
            </ul>
          </>
        ) : null}
        <p className="text-foreground-muted text-sm">
          {activation.prohibitedCount} ownership, banking, lending and licensing
          actions stay unavailable in every state of this case
          {activation.endsAt
            ? `, and everything above closes on ${activation.endsAt}.`
            : "."}
        </p>
      </div>
    ),
    decide: (
      <div className="space-y-3">
        <ul className="space-y-2">
          {requirements.map((r) => (
            <Line key={r.text} ok={r.met}>
              {r.text}
            </Line>
          ))}
        </ul>
        {unmet.length > 0 ? (
          <p className="text-warning text-sm font-medium">
            {unmet.length} condition{unmet.length === 1 ? "" : "s"} not met.
            Activation cannot be approved until{" "}
            {unmet.length === 1 ? "it is" : "they are"} resolved.
          </p>
        ) : null}
      </div>
    ),
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button variant="outline" onClick={() => (setStep(0), setOpen(true))}>
          <ShieldQuestion className="size-4" aria-hidden />
          {alreadyApproved
            ? "See what the reviewer checked"
            : "Review activation, stage by stage"}
        </Button>
        <p className="text-foreground-muted text-sm">
          Six stages · {requirements.length - unmet.length} of{" "}
          {requirements.length} conditions met
        </p>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Bypass review · {stage.title}</DialogTitle>
            <DialogDescription>{stage.question}</DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Progress
              value={((step + 1) / STAGES.length) * 100}
              aria-label={`Review progress, stage ${step + 1} of ${STAGES.length}`}
              className="h-1"
            />
            <ol className="text-foreground-muted flex flex-wrap gap-x-2 text-xs">
              {STAGES.map((s, i) => (
                <li
                  key={s.key}
                  aria-current={i === step ? "step" : undefined}
                  className={
                    i === step
                      ? "text-foreground font-medium"
                      : i < step
                        ? "text-primary-strong"
                        : undefined
                  }
                >
                  {s.title}
                  {i < STAGES.length - 1 ? " ›" : ""}
                </li>
              ))}
            </ol>
          </div>

          <div className="min-h-48">{bodies[stage.key]}</div>

          <StatusBadge tone="neutral" className="self-start">
            {alreadyApproved
              ? "Record of a decision already taken"
              : "Review only — nothing is granted here"}
          </StatusBadge>

          <DialogFooter className="sm:justify-between">
            <Button
              variant="ghost"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
            >
              Back
            </Button>
            {isLast ? (
              <Button
                disabled={unmet.length > 0 || alreadyApproved}
                onClick={() => setOpen(false)}
              >
                {alreadyApproved ? (
                  "Already approved"
                ) : unmet.length > 0 ? (
                  <>
                    <X className="size-4" aria-hidden />
                    Cannot approve yet
                  </>
                ) : (
                  "Approve limited activation"
                )}
              </Button>
            ) : (
              <Button onClick={() => setStep((s) => s + 1)}>
                Next
                <ArrowRight className="size-4" aria-hidden />
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
