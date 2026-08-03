"use client";

import { useId, useState } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import type { ChecklistItem } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ContinuityChecklistProps {
  items: ChecklistItem[];
}

export function ContinuityChecklist({ items }: ContinuityChecklistProps) {
  const [state, setState] = useState(items);
  const id = useId();
  const done = state.filter((i) => i.done).length;

  return (
    <Card>
      <CardContent className="space-y-5 px-6">
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-foreground text-sm font-medium">
              {done} of {state.length} complete
            </p>
            <span className="text-foreground-muted text-sm tabular-nums">
              {Math.round((done / state.length) * 100)}%
            </span>
          </div>
          <Progress
            value={(done / state.length) * 100}
            aria-label="Continuity checklist progress"
            className="h-1.5"
          />
        </div>
        <ul className="space-y-3">
          {state.map((item) => (
            /* min-h-11: the label is the target too, so the whole row clears
               the 44px floor (ruleset §56, Fitts's Law). */
            <li key={item.id} className="flex min-h-11 items-center gap-3">
              <Checkbox
                id={`${id}-${item.id}`}
                checked={item.done}
                onCheckedChange={(checked) =>
                  setState((prev) =>
                    prev.map((i) =>
                      i.id === item.id ? { ...i, done: checked === true } : i,
                    ),
                  )
                }
              />
              <Label
                htmlFor={`${id}-${item.id}`}
                className={cn(
                  "flex-1 py-3 font-normal",
                  item.done && "text-foreground-muted line-through",
                )}
              >
                {item.label}
              </Label>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
