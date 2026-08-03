"use client";

import { useState } from "react";
import { ArrowRight, Check, CircleAlert, PlayCircle } from "lucide-react";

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
import type { ContinuityScenario, DrillResult } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

/**
 * The five stages a real absence passes through. The drill walks them in order
 * so the owner rehearses the sequence, not a settings screen — ruleset §67
 * (continuity must be tested) and §48 (activation is distinct from saving).
 */
const STAGES = [
  {
    key: "trigger",
    title: "Trigger",
    question: "What starts the plan?",
  },
  {
    key: "confirmation",
    title: "Confirmation",
    question: "Who has to agree before anything changes?",
  },
  {
    key: "activation",
    title: "Activation",
    question: "What does Orion do the moment it starts?",
  },
  {
    key: "permission",
    title: "Access",
    question: "What can your operator actually do?",
  },
  {
    key: "review",
    title: "Review",
    question: "When does this get checked again?",
  },
] as const;

interface AbsenceDrillProps {
  scenario: ContinuityScenario;
  operatorName: string;
  grantedCapabilities: string[];
  /** Prior result for this scenario, if it has ever been rehearsed. */
  lastResult: DrillResult | null;
}

export function AbsenceDrill({
  scenario,
  operatorName,
  grantedCapabilities,
  lastResult,
}: AbsenceDrillProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<DrillResult | null>(lastResult);

  const stage = STAGES[step]!;
  const isLast = step === STAGES.length - 1;
  const finished = step >= STAGES.length;
  const blockerCount = result?.blockers.length ?? 0;

  function start() {
    setStep(0);
    setOpen(true);
  }

  function complete() {
    /* The rehearsal surfaces the blockers already recorded against the plan.
       No access is granted and nothing is activated — this is a walkthrough. */
    setResult({
      scenarioKey: scenario.key,
      ranAt: new Date().toISOString().slice(0, 10),
      coveredHours: 24,
      ownerInterventions: scenario.blockers.length,
      blockers: scenario.blockers,
    });
    setStep(STAGES.length);
  }

  const stageBody: Record<(typeof STAGES)[number]["key"], React.ReactNode> = {
    trigger: <p className="text-foreground text-sm">{scenario.trigger}.</p>,
    confirmation: (
      <div className="space-y-2 text-sm">
        <p className="text-foreground">
          Orion asks {operatorName} to confirm they can cover. Nothing changes
          until they accept.
        </p>
        <p className="text-foreground-muted">
          If they decline or do not answer within four hours, Orion escalates to
          your secondary operator and tells you.
        </p>
      </div>
    ),
    activation: (
      <ul className="space-y-2 text-sm">
        {scenario.notifications.map((n) => (
          <li key={n} className="flex items-start gap-2">
            <ArrowRight
              className="text-foreground-muted mt-0.5 size-3.5 shrink-0"
              aria-hidden
            />
            <span className="text-foreground">{n} is notified</span>
          </li>
        ))}
        <li className="flex items-start gap-2">
          <ArrowRight
            className="text-foreground-muted mt-0.5 size-3.5 shrink-0"
            aria-hidden
          />
          <span className="text-foreground">
            Temporary Orion access opens for {operatorName}, capped at{" "}
            {formatCurrency(scenario.spendLimit)}
          </span>
        </li>
      </ul>
    ),
    permission: (
      <div className="space-y-3">
        <ul className="space-y-1.5 text-sm">
          {grantedCapabilities.map((c) => (
            <li key={c} className="flex items-start gap-2">
              <Check
                className="text-success mt-0.5 size-3.5 shrink-0"
                aria-hidden
              />
              <span className="text-foreground">{c}</span>
            </li>
          ))}
        </ul>
        <LegalNote>
          This access is inside Orion only. Your bank, payroll provider, and
          landlord each need their own authorization, arranged in advance.
        </LegalNote>
      </div>
    ),
    review: (
      <div className="space-y-2 text-sm">
        <p className="text-foreground">{scenario.reviewSchedule}.</p>
        <p className="text-foreground-muted">
          Access ends automatically after {scenario.duration.toLowerCase()}, or
          the moment you mark yourself back.
        </p>
      </div>
    ),
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button onClick={start}>
          <PlayCircle className="size-4" aria-hidden />
          Run a one-day absence drill
        </Button>
        {result ? (
          <p className="text-foreground-muted text-sm">
            Last rehearsed {result.ranAt} · {result.ownerInterventions}{" "}
            {result.ownerInterventions === 1 ? "blocker" : "blockers"} found
          </p>
        ) : (
          <p className="text-warning text-sm font-medium">
            Never rehearsed — untested plans fail on details
          </p>
        )}
      </div>

      {/* Drill findings: a muted inset, not another bordered card (§34). */}
      {result ? (
        <div className="bg-surface-muted rounded-inset mt-4 p-4">
          <h3 className="text-foreground text-sm font-semibold">
            What the last drill found
          </h3>
          {result.blockers.length === 0 ? (
            <p className="text-success mt-2 text-sm">
              The shop ran a full day with no owner intervention.
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {result.blockers.map((b) => (
                <li key={b} className="flex items-start gap-2 text-sm">
                  <CircleAlert
                    className="text-warning mt-0.5 size-4 shrink-0"
                    aria-hidden
                  />
                  <span className="text-foreground/80">{b}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          {finished ? (
            /* Peak–End rule (§10): the drill ends on achieved value stated in
               business terms, not "step 5 complete". */
            <>
              <DialogHeader>
                <DialogTitle>
                  Northstar covered a full day without you
                </DialogTitle>
                <DialogDescription>
                  {operatorName} would have run the shop for{" "}
                  {result?.coveredHours ?? 24} hours. Orion found {blockerCount}{" "}
                  {blockerCount === 1 ? "thing" : "things"} that would still
                  have needed you.
                </DialogDescription>
              </DialogHeader>
              <ul className="space-y-2">
                {result?.blockers.map((b) => (
                  <li key={b} className="flex items-start gap-2 text-sm">
                    <CircleAlert
                      className="text-warning mt-0.5 size-4 shrink-0"
                      aria-hidden
                    />
                    <span className="text-foreground/80">{b}</span>
                  </li>
                ))}
              </ul>
              <p className="text-foreground-muted text-sm">
                {blockerCount === 0
                  ? "Nothing needed you. This plan holds for a full week."
                  : `Clear ${blockerCount === 1 ? "it" : `all ${blockerCount}`} and this plan covers a full week instead of a day.`}
              </p>
              <DialogFooter>
                <Button onClick={() => setOpen(false)}>
                  {blockerCount === 0 ? "Close" : "Close and fix these"}
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>
                  {scenario.name} drill · {stage.title}
                </DialogTitle>
                <DialogDescription>{stage.question}</DialogDescription>
              </DialogHeader>

              {/* Multi-step visibility (§45) and goal-gradient (§12). */}
              <div className="space-y-2">
                <Progress
                  value={((step + 1) / STAGES.length) * 100}
                  aria-label={`Drill progress, step ${step + 1} of ${STAGES.length}`}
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

              <div className="min-h-32">{stageBody[stage.key]}</div>

              <StatusBadge tone="neutral" className="self-start">
                Rehearsal only — no access is granted
              </StatusBadge>

              <DialogFooter className="sm:justify-between">
                <Button
                  variant="ghost"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={step === 0}
                >
                  Back
                </Button>
                <Button
                  onClick={() => (isLast ? complete() : setStep((s) => s + 1))}
                >
                  {isLast ? "Finish drill" : "Next"}
                  <ArrowRight className="size-4" aria-hidden />
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
