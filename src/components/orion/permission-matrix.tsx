"use client";

import { useId, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { toast } from "sonner";

import {
  PERMISSION_LABELS,
  PERMISSION_LEVEL_HINTS,
  PERMISSION_LEVEL_LABELS,
} from "@/components/orion/continuity-scenario-card";
import { LegalNote } from "@/components/orion/legal-note";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { PermissionKey, PermissionLevel } from "@/lib/types";
import { cn } from "@/lib/utils";

const PERMISSION_KEYS = Object.keys(PERMISSION_LABELS) as PermissionKey[];
const LEVELS = Object.keys(PERMISSION_LEVEL_LABELS) as PermissionLevel[];

type Matrix = Record<PermissionKey, PermissionLevel>;

const LEVEL_RANK: Record<PermissionLevel, number> = {
  none: 0,
  view: 1,
  limited: 2,
  full: 3,
};

function withDefaults(initial: Partial<Matrix>): Matrix {
  return PERMISSION_KEYS.reduce((acc, key) => {
    acc[key] = initial[key] ?? "none";
    return acc;
  }, {} as Matrix);
}

interface PermissionMatrixProps {
  initial?: Partial<Matrix>;
  /** Scope line — a grant with no stated limit is not a grant (B2). */
  scope: {
    scenarioName: string;
    operatorName: string;
    duration: string;
    ceiling: string;
  };
  onChange?: (value: Matrix) => void;
}

/**
 * Permission edits stage before they commit. Ruleset §47 lists permissions and
 * authority changes as exactly the class of change that must NOT be optimistic,
 * and Orion must never silently grant authority — so a radio click marks a
 * pending change, and applying it requires a confirmation naming what widens.
 */
export function PermissionMatrix({
  initial = {},
  scope,
  onChange,
}: PermissionMatrixProps) {
  const [committed, setCommitted] = useState<Matrix>(() =>
    withDefaults(initial),
  );
  const [draft, setDraft] = useState<Matrix>(() => withDefaults(initial));
  const [confirmOpen, setConfirmOpen] = useState(false);
  const groupId = useId();

  const changes = PERMISSION_KEYS.filter(
    (key) => draft[key] !== committed[key],
  ).map((key) => ({
    key,
    from: committed[key],
    to: draft[key],
    widening: LEVEL_RANK[draft[key]] > LEVEL_RANK[committed[key]],
  }));

  function stage(key: PermissionKey, level: PermissionLevel) {
    setDraft((prev) => ({ ...prev, [key]: level }));
  }

  function apply() {
    const previous = committed;
    const count = changes.length;
    setCommitted(draft);
    onChange?.(draft);
    setConfirmOpen(false);
    toast.success(
      `${count} ${count === 1 ? "permission" : "permissions"} updated for ${scope.operatorName}`,
      {
        description: `Applies to ${scope.scenarioName} · ${scope.duration}.`,
        // Undo for a reversible change (§50).
        action: {
          label: "Undo",
          onClick: () => {
            setCommitted(previous);
            setDraft(previous);
            onChange?.(previous);
          },
        },
      },
    );
  }

  return (
    <div className="space-y-4">
      {/* Who, what, how much, until when — the grant certificate (B2). */}
      <div className="border-border bg-secondary/40 flex flex-wrap items-center gap-x-6 gap-y-1 rounded-lg border px-4 py-3 text-sm">
        <span className="text-foreground-muted">
          Scenario{" "}
          <span className="text-foreground font-medium">
            {scope.scenarioName}
          </span>
        </span>
        <span className="text-foreground-muted">
          Operator{" "}
          <span className="text-foreground font-medium">
            {scope.operatorName}
          </span>
        </span>
        <span className="text-foreground-muted">
          Expires{" "}
          <span className="text-foreground font-medium">{scope.duration}</span>
        </span>
        <span className="text-foreground-muted">
          Spend ceiling{" "}
          <span className="text-foreground font-medium">{scope.ceiling}</span>
        </span>
      </div>

      {/* Desktop: a real matrix table with one radio group per permission. */}
      <Card className="hidden shadow-xs md:block">
        <CardContent className="px-2">
          <Table>
            <TableCaption className="sr-only">
              Access granted to the assigned operator for each permission.
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col" className="w-56">
                  Permission
                </TableHead>
                {LEVELS.map((level) => (
                  <TableHead
                    key={level}
                    scope="col"
                    className="text-center align-bottom"
                  >
                    <span className="block">
                      {PERMISSION_LEVEL_LABELS[level]}
                    </span>
                    {/* Capability plus ceiling, never a bare label (B1). */}
                    <span className="text-foreground-muted mx-auto block max-w-32 text-xs leading-tight font-normal whitespace-normal">
                      {PERMISSION_LEVEL_HINTS[level]}
                    </span>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {PERMISSION_KEYS.map((key) => {
                const pending = draft[key] !== committed[key];
                return (
                  <TableRow
                    key={key}
                    className={cn(pending && "bg-primary-soft/60")}
                  >
                    <TableHead
                      scope="row"
                      className="text-foreground font-medium"
                    >
                      <span className="block">{PERMISSION_LABELS[key]}</span>
                      <span className="text-foreground-muted block text-xs font-normal">
                        {PERMISSION_LEVEL_HINTS[draft[key]]}
                        {pending ? " · not applied yet" : ""}
                      </span>
                    </TableHead>
                    {LEVELS.map((level) => (
                      <TableCell key={level} className="p-0 text-center">
                        {/* The whole cell is the target, not the 16px dot —
                            Fitts's Law and §56 (44×44 minimum). */}
                        <label className="hover:bg-accent/60 flex min-h-11 cursor-pointer items-center justify-center">
                          <input
                            type="radio"
                            name={`${groupId}-${key}`}
                            value={level}
                            checked={draft[key] === level}
                            onChange={() => stage(key, level)}
                            aria-label={`${PERMISSION_LABELS[key]}: ${PERMISSION_LEVEL_LABELS[level]} — ${PERMISSION_LEVEL_HINTS[level]}`}
                            className="accent-primary focus-visible:ring-ring size-4 focus-visible:ring-2 focus-visible:ring-offset-2"
                          />
                        </label>
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Mobile: one compact row per permission, in one container. */}
      <ul className="divide-border border-border bg-card divide-y rounded-lg border md:hidden">
        {PERMISSION_KEYS.map((key) => (
          <li key={key} className="space-y-2 p-4">
            <Label htmlFor={`${groupId}-m-${key}`}>
              {PERMISSION_LABELS[key]}
            </Label>
            <Select
              value={draft[key]}
              onValueChange={(v) => stage(key, v as PermissionLevel)}
            >
              <SelectTrigger id={`${groupId}-m-${key}`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LEVELS.map((level) => (
                  <SelectItem key={level} value={level}>
                    {PERMISSION_LEVEL_LABELS[level]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-foreground-muted text-xs">
              {PERMISSION_LEVEL_HINTS[draft[key]]}
              {draft[key] !== committed[key] ? " · not applied yet" : ""}
            </p>
          </li>
        ))}
      </ul>

      {/* Visibility of system status (Nielsen #1): pending authority changes
          announce themselves and cannot be forgotten. */}
      <div
        aria-live="polite"
        className={cn(
          "border-border bg-card sticky bottom-4 flex flex-wrap items-center gap-3 rounded-lg border p-3 shadow-sm",
          changes.length === 0 && "hidden",
        )}
      >
        <p className="text-foreground flex-1 text-sm font-medium">
          {changes.length} {changes.length === 1 ? "change" : "changes"} not
          applied yet
        </p>
        <Button variant="ghost" onClick={() => setDraft(committed)}>
          Discard
        </Button>
        <Button onClick={() => setConfirmOpen(true)}>Review and apply</Button>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Change what {scope.operatorName} can do?</DialogTitle>
            {/* Consequence, never "are you sure?" (§49). */}
            <DialogDescription>
              These take effect the next time {scope.scenarioName.toLowerCase()}{" "}
              activates, and expire after {scope.duration.toLowerCase()}.
            </DialogDescription>
          </DialogHeader>

          <ul className="divide-border divide-y">
            {changes.map((c) => (
              <li key={c.key} className="flex items-start gap-3 py-2.5">
                {c.widening ? (
                  <ShieldAlert
                    className="text-warning mt-0.5 size-4 shrink-0"
                    aria-hidden
                  />
                ) : (
                  <span className="mt-0.5 size-4 shrink-0" aria-hidden />
                )}
                <div className="text-sm">
                  <p className="text-foreground font-medium">
                    {PERMISSION_LABELS[c.key]}
                  </p>
                  <p className="text-foreground-muted">
                    {PERMISSION_LEVEL_LABELS[c.from]} →{" "}
                    <span className="text-foreground font-medium">
                      {PERMISSION_LEVEL_LABELS[c.to]}
                    </span>
                    . {PERMISSION_LEVEL_HINTS[c.to]}.
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <LegalNote>
            These levels govern Orion only. Banks, payroll providers, landlords,
            insurers, and licensing boards each require their own authorization.
          </LegalNote>

          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button onClick={apply}>
              Apply {changes.length}{" "}
              {changes.length === 1 ? "change" : "changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
