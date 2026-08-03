import { CalendarClock, CheckCircle2, GaugeCircle } from "lucide-react";

import { ActionQueue } from "@/components/orion/action-queue";
import { ActivityTimeline } from "@/components/orion/activity-timeline";
import { BusinessStatus } from "@/components/orion/business-status";
import { EmptyState } from "@/components/orion/empty-state";
import { MetricCard } from "@/components/orion/metric-card";
import { ReadinessScore } from "@/components/orion/readiness-score";
import { SectionHeader } from "@/components/orion/section-header";
import { StatusBadge, type StatusTone } from "@/components/orion/status-badge";
import { Surface } from "@/components/orion/surface";
import {
  activity,
  alerts,
  continuityPlan,
  coverageToday,
  metrics,
  readinessBreakdown,
  readinessScore,
  upcoming,
} from "@/lib/mock-data";
import type { Severity, UpcomingItem } from "@/lib/types";

export const metadata = { title: "Operations" };

/** Fixed reference so relative timestamps render identically on every request. */
const NOW = new Date("2026-08-02T15:00:00-07:00");

const INVERTED_METRICS = new Set(["open_tasks"]);

const severityRank: Record<Severity, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

const kindLabel: Record<UpcomingItem["kind"], string> = {
  absence: "Absence",
  busy: "Peak demand",
  gap: "Coverage gap",
  vendor: "Vendor",
};

const kindTone: Record<UpcomingItem["kind"], StatusTone> = {
  absence: "primary",
  busy: "neutral",
  gap: "warning",
  vendor: "neutral",
};

const dayFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "America/Los_Angeles",
});

function daysUntil(iso: string) {
  const target = new Date(`${iso}T00:00:00-07:00`).getTime();
  return Math.round((target - NOW.getTime()) / 86_400_000);
}

export default function OperationsPage() {
  const rankedAlerts = [...alerts].sort(
    (a, b) => severityRank[a.severity] - severityRank[b.severity],
  );

  /* Explainable scoring: the headline number always carries its reason and the
     ceiling it reaches if the open risks are cleared. Never a bare number. */
  const totalLift = rankedAlerts.reduce((sum, a) => sum + a.lift, 0);
  const ceiling = Math.min(100, readinessScore + totalLift);
  const weakest = [...readinessBreakdown].sort((a, b) => a.score - b.score)[0];
  const weakestSentence = weakest
    ? `${weakest.label} is the weakest link — ${weakest.note.charAt(0).toLowerCase()}${weakest.note.slice(1)}.`
    : "Every readiness factor is covered.";

  /* Soonest first — the serial position effect puts the most consequential item
     where it will actually be read (§13), not wherever its category sorted. */
  const schedule = [...upcoming].sort((a, b) => a.at.localeCompare(b.at));

  return (
    <div className="space-y-10">
      <SectionHeader
        as="h1"
        title="Operations"
        description="How your business is running, and how well it could run without you."
      />

      {/* One dominant status module: consequence, then score, then today's
          coverage. See docs/ui-ux-audit.md A1/A2. */}
      <BusinessStatus
        autonomyDays={continuityPlan.autonomyDays}
        score={readinessScore}
        ceiling={ceiling}
        weakestLink={weakestSentence}
        openRiskCount={rankedAlerts.length}
        coverage={coverageToday}
      />

      <section aria-label="Prioritized actions" className="space-y-4">
        <SectionHeader
          title="Do this next"
          description="Ranked by what breaks first if it is ignored."
        />
        {rankedAlerts.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            tone="affirmative"
            title="Nothing needs your attention"
            description="Every risk on your continuity plan is currently covered."
          />
        ) : (
          <ActionQueue alerts={rankedAlerts} />
        )}
      </section>

      <section aria-label="Readiness breakdown" className="space-y-4">
        <SectionHeader
          title="What the readiness number is made of"
          description="Each factor and the single step that moves it most."
        />
        <Surface>
          {readinessBreakdown.length === 0 ? (
            <EmptyState
              icon={GaugeCircle}
              title="No readiness data"
              description="Complete your continuity plan to generate a breakdown."
            />
          ) : (
            <ReadinessScore
              score={readinessScore}
              breakdown={readinessBreakdown}
              compact
              showScore={false}
              columns
            />
          )}
        </Surface>
      </section>

      {/* Supporting evidence sits below the recommendation, never above it. */}
      <section aria-label="Today's numbers" className="space-y-4">
        <SectionHeader
          title="Today's numbers"
          description="Compared against the same weekday, so a number always has a baseline."
        />
        {metrics.length === 0 ? (
          <EmptyState
            icon={GaugeCircle}
            title="No metrics yet"
            description="Connect your point of sale to see daily operating numbers."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {metrics.map((m) => (
              <MetricCard
                key={m.id}
                label={m.label}
                value={m.value}
                delta={m.delta}
                trend={m.trend}
                hint={m.hint}
                invertTrendColor={INVERTED_METRICS.has(m.id)}
              />
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-10 xl:grid-cols-2">
        {/* One date-ordered list, not four boxed groups of one (§33, §34). */}
        <section aria-label="Coming up" className="space-y-4">
          <SectionHeader
            title="Coming up"
            description="Absences, demand spikes, and commitments, soonest first."
          />
          {schedule.length === 0 ? (
            <EmptyState
              icon={CalendarClock}
              title="Nothing scheduled"
              description="Absences and busy periods will show up here as they are planned."
            />
          ) : (
            <Surface pad="none">
              <div>
                <ul className="divide-border/70 divide-y">
                  {schedule.map((item) => {
                    const days = daysUntil(item.at);
                    return (
                      <li
                        key={item.id}
                        className="flex flex-wrap items-start gap-x-4 gap-y-2 px-5 py-4 sm:px-6"
                      >
                        <div className="w-14 shrink-0">
                          <p className="text-foreground text-sm font-medium tabular-nums">
                            {dayFormat.format(
                              new Date(`${item.at}T12:00:00-07:00`),
                            )}
                          </p>
                          {/* Time as a first-class object (§62) — an absolute
                              date alone does not convey urgency. */}
                          <p className="text-foreground-muted text-xs">
                            {days <= 0
                              ? "today"
                              : days === 1
                                ? "tomorrow"
                                : `in ${days}d`}
                          </p>
                        </div>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-foreground text-sm font-medium">
                              {item.label}
                            </p>
                            <StatusBadge tone={kindTone[item.kind]}>
                              {kindLabel[item.kind]}
                            </StatusBadge>
                          </div>
                          <p className="text-foreground-muted text-sm">
                            {item.detail}
                          </p>
                          <p className="text-foreground-muted text-xs">
                            {item.window}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </Surface>
          )}
        </section>

        <section aria-label="Today's activity" className="space-y-4">
          <SectionHeader
            title="Today's activity"
            description="What has happened across the shop today."
          />
          <Surface>
            <ActivityTimeline events={activity} now={NOW} />
          </Surface>
        </section>
      </div>
    </div>
  );
}
