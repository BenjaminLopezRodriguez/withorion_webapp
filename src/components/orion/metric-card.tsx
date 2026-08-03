import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import type { Trend } from "@/lib/types";
import { cn } from "@/lib/utils";

const trendIcon = {
  up: ArrowUpRight,
  down: ArrowDownRight,
  flat: ArrowRight,
} as const;

interface MetricCardProps {
  label: string;
  value: string;
  delta?: string | null;
  trend?: Trend;
  hint?: string;
  /** Set when a rising number is bad (e.g. open issues). */
  invertTrendColor?: boolean;
  className?: string;
}

export function MetricCard({
  label,
  value,
  delta,
  trend = "flat",
  hint,
  invertTrendColor = false,
  className,
}: MetricCardProps) {
  const Icon = trendIcon[trend];
  const positive = invertTrendColor ? trend === "down" : trend === "up";
  const negative = invertTrendColor ? trend === "up" : trend === "down";

  return (
    <Card className={cn("shadow-xs", className)}>
      <CardContent className="space-y-2 px-5">
        <p className="text-foreground-muted text-sm font-medium">{label}</p>
        <div className="flex items-baseline gap-2">
          <span className="text-foreground text-2xl font-semibold tracking-tight tabular-nums">
            {value}
          </span>
          {delta ? (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 text-xs font-medium",
                positive && "text-success",
                negative && "text-destructive",
                !positive && !negative && "text-foreground-muted",
              )}
            >
              <Icon className="size-3" aria-hidden />
              {delta}
            </span>
          ) : null}
        </div>
        {hint ? <p className="text-foreground-muted text-xs">{hint}</p> : null}
      </CardContent>
    </Card>
  );
}
