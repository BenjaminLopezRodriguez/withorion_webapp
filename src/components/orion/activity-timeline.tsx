import {
  ClipboardCheck,
  Clock,
  Package,
  ShieldCheck,
  Truck,
  type LucideIcon,
} from "lucide-react";

import { EmptyState } from "@/components/orion/empty-state";
import type { ActivityEvent } from "@/lib/types";
import { cn, formatRelativeTime } from "@/lib/utils";

const kindIcon: Record<ActivityEvent["kind"], LucideIcon> = {
  checklist: ClipboardCheck,
  inventory: Package,
  shift: Clock,
  vendor: Truck,
  continuity: ShieldCheck,
};

interface ActivityTimelineProps {
  events: ActivityEvent[];
  /** Reference point for relative times — pass a fixed date for stable output. */
  now?: Date;
  className?: string;
}

export function ActivityTimeline({
  events,
  now,
  className,
}: ActivityTimelineProps) {
  if (events.length === 0) {
    return (
      <EmptyState
        icon={Clock}
        title="No activity yet"
        description="Shift, checklist, and vendor events will appear here as they happen."
      />
    );
  }

  return (
    <ol className={cn("space-y-5", className)}>
      {events.map((event, i) => {
        const Icon = kindIcon[event.kind];
        const at = new Date(event.at);
        return (
          <li key={event.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span className="bg-primary-soft text-primary-strong flex size-8 shrink-0 items-center justify-center rounded-full">
                <Icon className="size-4" aria-hidden />
              </span>
              {i < events.length - 1 ? (
                <span aria-hidden className="bg-border mt-2 w-px flex-1" />
              ) : null}
            </div>
            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <p className="text-foreground text-sm font-medium">
                  {event.title}
                </p>
                <time
                  dateTime={event.at}
                  className="text-foreground-muted text-xs whitespace-nowrap"
                >
                  {formatRelativeTime(at, now)}
                </time>
              </div>
              <p className="text-foreground-muted mt-0.5 text-sm">
                {event.detail}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
