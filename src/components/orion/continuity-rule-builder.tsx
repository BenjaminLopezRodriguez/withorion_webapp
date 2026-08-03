"use client";

import { useEffect, useId, useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import type { ActionKey, ConditionKey, ContinuityRule } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

const STORAGE_KEY = "orion.continuity-rules";

const CONDITION_LABELS: Record<ConditionKey, string> = {
  manual_activation: "Manual activation",
  missed_check_ins: "Missed check-ins",
  medical_leave_start: "Medical leave start date",
  calendar_absence: "Calendar absence",
  inactivity_period: "Inactivity period",
  emergency_contact_activation: "Emergency contact activation",
};

const CONDITION_CLAUSES: Record<ConditionKey, string> = {
  manual_activation: "the owner marks themselves unavailable",
  missed_check_ins: "check-ins are missed",
  medical_leave_start: "a medical leave start date is recorded",
  calendar_absence: "a calendar absence is recorded",
  inactivity_period: "there is no account activity",
  emergency_contact_activation: "an emergency contact activates the plan",
};

const ACTION_LABELS: Record<ActionKey, string> = {
  notify_partner: "Notify partner",
  assign_operator: "Assign operator",
  grant_permissions: "Grant temporary permissions",
  alert_family: "Alert family",
  notify_accountant: "Notify accountant",
  daily_report: "Produce daily report",
  freeze_high_risk: "Freeze high-risk actions",
  schedule_reassessment: "Schedule reassessment",
};

const ACTION_CLAUSES: Record<ActionKey, string> = {
  notify_partner: "notify the primary partner",
  assign_operator: "assign a backup operator",
  grant_permissions: "grant operational dashboard access",
  alert_family: "alert the family contact",
  notify_accountant: "notify the accountant",
  daily_report: "send a daily business summary to the owner",
  freeze_high_risk: "freeze high-risk actions",
  schedule_reassessment: "schedule a reassessment",
};

const CONDITION_KEYS = Object.keys(CONDITION_LABELS) as ConditionKey[];
const ACTION_KEYS = Object.keys(ACTION_LABELS) as ActionKey[];

const THRESHOLDS = [
  "More than 24 hours",
  "More than 72 hours",
  "More than 5 days",
  "More than 30 days",
  "2 consecutive missed check-ins",
];

/** Turns a rule into a sentence an owner can read back to themselves. */
function ruleSentence(rule: ContinuityRule) {
  const clauses = [
    ...rule.actions.map((a) => ACTION_CLAUSES[a]),
    `allow expenses up to ${formatCurrency(rule.spendLimit)}`,
  ];
  const joined =
    clauses.length > 1
      ? `${clauses.slice(0, -1).join(", ")}, and ${clauses[clauses.length - 1]}`
      : clauses[0];
  return `When ${CONDITION_CLAUSES[rule.condition]} for ${rule.threshold.toLowerCase()}, ${joined}.`;
}

function isRuleArray(value: unknown): value is ContinuityRule[] {
  return (
    Array.isArray(value) &&
    value.every(
      (r) =>
        typeof r === "object" &&
        r !== null &&
        typeof (r as ContinuityRule).id === "string" &&
        Array.isArray((r as ContinuityRule).actions),
    )
  );
}

interface ContinuityRuleBuilderProps {
  initialRules: ContinuityRule[];
}

export function ContinuityRuleBuilder({
  initialRules,
}: ContinuityRuleBuilderProps) {
  const [savedRules, setSavedRules] = useState<ContinuityRule[]>(initialRules);
  const [hydrated, setHydrated] = useState(false);
  const [condition, setCondition] = useState<ConditionKey>("manual_activation");
  const [threshold, setThreshold] = useState(THRESHOLDS[0]!);
  const [actions, setActions] = useState<ActionKey[]>(["notify_partner"]);
  const [spendLimit, setSpendLimit] = useState(5000);
  const [pendingDelete, setPendingDelete] = useState<ContinuityRule | null>(
    null,
  );
  const id = useId();

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : null;
      if (isRuleArray(parsed)) setSavedRules(parsed);
    } catch {
      /* corrupt or unavailable storage — keep the seeded rules */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedRules));
    } catch {
      /* storage full or blocked — the in-memory list still works */
    }
  }, [savedRules, hydrated]);

  function toggleAction(action: ActionKey, checked: boolean) {
    setActions((prev) =>
      checked ? [...prev, action] : prev.filter((a) => a !== action),
    );
  }

  function createRule() {
    if (actions.length === 0) {
      toast.error("Choose at least one action for this rule.");
      return;
    }
    setSavedRules((prev) => [
      ...prev,
      {
        id: `rule_${Date.now()}`,
        condition,
        threshold: threshold.trim() || "More than 24 hours",
        actions,
        spendLimit,
        enabled: true,
      },
    ]);
    toast.success("Continuity rule created.");
  }

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <Card className="shadow-xs lg:col-span-3">
        <CardContent className="space-y-6 px-6">
          <fieldset className="space-y-2">
            <legend className="text-foreground-muted mb-2 text-xs font-medium tracking-wide uppercase">
              When
            </legend>
            <Label htmlFor={`${id}-condition`}>This happens</Label>
            <Select
              value={condition}
              onValueChange={(v) => setCondition(v as ConditionKey)}
            >
              <SelectTrigger id={`${id}-condition`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CONDITION_KEYS.map((key) => (
                  <SelectItem key={key} value={key}>
                    {CONDITION_LABELS[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-foreground-muted mb-2 text-xs font-medium tracking-wide uppercase">
              For
            </legend>
            <Label htmlFor={`${id}-threshold`}>Threshold</Label>
            <Input
              id={`${id}-threshold`}
              value={threshold}
              list={`${id}-threshold-options`}
              onChange={(e) => setThreshold(e.target.value)}
              placeholder="More than 24 hours"
            />
            <datalist id={`${id}-threshold-options`}>
              {THRESHOLDS.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="text-foreground-muted mb-2 text-xs font-medium tracking-wide uppercase">
              Then
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {ACTION_KEYS.map((action) => (
                /* Row is the target, not the 16px box (§56, Fitts's Law). */
                <div
                  key={action}
                  className="flex min-h-11 items-center gap-2.5"
                >
                  <Checkbox
                    id={`${id}-${action}`}
                    checked={actions.includes(action)}
                    onCheckedChange={(c) => toggleAction(action, c === true)}
                  />
                  <Label
                    htmlFor={`${id}-${action}`}
                    className="flex-1 py-3 font-normal"
                  >
                    {ACTION_LABELS[action]}
                  </Label>
                </div>
              ))}
            </div>
          </fieldset>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor={`${id}-spend`}>Spend limit while active</Label>
            <Input
              id={`${id}-spend`}
              type="number"
              min={0}
              step={100}
              value={spendLimit}
              onChange={(e) => setSpendLimit(Number(e.target.value) || 0)}
              className="max-w-40"
            />
            <p className="text-foreground-muted text-xs">
              The operator can approve expenses up to{" "}
              {formatCurrency(spendLimit)} without you.
            </p>
          </div>

          <Button onClick={createRule}>Create rule</Button>
        </CardContent>
      </Card>

      <div className="space-y-3 lg:col-span-2">
        {savedRules.length === 0 ? (
          <Card className="border-border border-dashed shadow-xs">
            <CardContent className="px-6">
              <p className="text-foreground-muted text-sm">
                No rules yet. Create one so coverage starts without you having
                to ask.
              </p>
            </CardContent>
          </Card>
        ) : (
          <ul className="space-y-3">
            {savedRules.map((rule) => (
              <li key={rule.id}>
                <Card>
                  <CardContent className="space-y-3 px-5">
                    <p className="text-foreground text-sm">
                      {ruleSentence(rule)}
                    </p>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Switch
                          id={`${id}-enabled-${rule.id}`}
                          checked={rule.enabled}
                          onCheckedChange={(checked) =>
                            setSavedRules((prev) =>
                              prev.map((r) =>
                                r.id === rule.id
                                  ? { ...r, enabled: checked }
                                  : r,
                              ),
                            )
                          }
                        />
                        <Label
                          htmlFor={`${id}-enabled-${rule.id}`}
                          className="text-foreground-muted py-3 font-normal"
                        >
                          {rule.enabled ? "Active" : "Paused"}
                        </Label>
                      </div>
                      <Button
                        variant="ghost"
                        className="text-foreground-muted hover:text-destructive"
                        onClick={() => setPendingDelete(rule)}
                      >
                        <Trash2 className="size-4" aria-hidden />
                        Delete
                        <span className="sr-only">
                          {" "}
                          rule: {ruleSentence(rule)}
                        </span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Destructive actions state the consequence, never "are you sure?" —
          ruleset §49. Deleting a trigger silently removes coverage. */}
      <Dialog
        open={pendingDelete !== null}
        onOpenChange={(open) => !open && setPendingDelete(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete this automatic trigger?</DialogTitle>
            <DialogDescription>
              Nothing will happen automatically when{" "}
              {pendingDelete
                ? CONDITION_CLAUSES[pendingDelete.condition]
                : "this condition is met"}
              . Coverage would then depend on you asking for it in person.
            </DialogDescription>
          </DialogHeader>
          {pendingDelete ? (
            <p className="text-foreground-muted border-border rounded-md border p-3 text-sm">
              {ruleSentence(pendingDelete)}
            </p>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingDelete(null)}>
              Keep the trigger
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                const removed = pendingDelete;
                if (!removed) return;
                setSavedRules((prev) =>
                  prev.filter((r) => r.id !== removed.id),
                );
                setPendingDelete(null);
                toast.success("Trigger deleted", {
                  // Undo for a reversible action (§50).
                  action: {
                    label: "Undo",
                    onClick: () =>
                      setSavedRules((prev) =>
                        prev.some((r) => r.id === removed.id)
                          ? prev
                          : [...prev, removed],
                      ),
                  },
                });
              }}
            >
              Delete trigger
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
