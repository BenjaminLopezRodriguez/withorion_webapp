import { ShieldCheck } from "lucide-react";

import { StatusBadge, type StatusTone } from "@/components/orion/status-badge";
import { alerts, partners, readinessScore } from "@/lib/mock-data";
import { PARTNER_STATUS_LABELS } from "@/lib/types";
import { cn, initials } from "@/lib/utils";

const partnerTone: Record<string, StatusTone> = {
  available_this_week: "success",
  open_to_introductions: "neutral",
  connected: "primary",
  currently_assigned: "warning",
};

const severityTone: Record<string, StatusTone> = {
  critical: "danger",
  high: "warning",
  medium: "neutral",
  low: "neutral",
};

/**
 * Static, non-interactive marketing mock of the Orion dashboard.
 * Deliberately quieter than the real app: fewer rows, softer type.
 */
export function ProductPreview() {
  const previewPartners = partners.slice(0, 3);
  const previewAlerts = alerts.slice(0, 2);
  const backup = partners[0];

  return (
    <div
      aria-hidden
      className="bg-surface rounded-workspace overflow-hidden shadow-md"
    >
      {/* window chrome */}
      <div className="bg-surface-muted flex items-center gap-2 px-5 py-3.5">
        <span className="bg-foreground-faint/40 size-2.5 rounded-full" />
        <span className="bg-foreground-faint/40 size-2.5 rounded-full" />
        <span className="bg-foreground-faint/40 size-2.5 rounded-full" />
        <span className="text-foreground-muted ml-3 text-xs font-medium">
          Northstar Coffee · Continuity overview
        </span>
      </div>

      <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-5">
        {/* readiness + backup operator */}
        <div className="flex flex-col gap-4 lg:col-span-2">
          <div className="bg-surface-muted rounded-inset p-4">
            <p className="text-foreground-muted text-xs font-medium">
              Continuity readiness
            </p>
            <p className="text-foreground text-title mt-2 font-normal">
              {readinessScore}%
            </p>
            <div className="bg-surface-strong mt-3 h-1.5 w-full overflow-hidden rounded-full">
              <div
                className="bg-primary h-full rounded-full"
                style={{ width: `${readinessScore}%` }}
              />
            </div>
            <p className="text-foreground-muted mt-3 text-xs">
              Up 6 points since last month
            </p>
          </div>

          <div className="bg-primary-soft rounded-inset p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="text-primary-strong size-4" />
              <p className="text-foreground text-xs font-medium">
                Backup operator
              </p>
            </div>
            <p className="text-foreground mt-2 text-sm font-medium">
              {backup?.name}
            </p>
            <p className="text-foreground-muted text-xs">
              Confirmed · responds within 2 hours
            </p>
          </div>
        </div>

        {/* partners + alerts */}
        <div className="flex flex-col gap-5 lg:col-span-3">
          <div className="bg-surface-muted rounded-inset overflow-hidden">
            <p className="text-foreground-muted px-4 pt-3 pb-1 text-xs font-medium">
              Available partners
            </p>
            <ul>
              {previewPartners.map((partner) => (
                <li
                  key={partner.id}
                  className="flex items-center gap-3 px-4 py-3"
                >
                  <span className="bg-surface-strong text-foreground-muted flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
                    {initials(partner.name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-foreground block truncate text-sm font-medium">
                      {partner.name}
                    </span>
                    <span className="text-foreground-muted block truncate text-xs">
                      {partner.currentRole}
                    </span>
                  </span>
                  <StatusBadge
                    tone={partnerTone[partner.status] ?? "neutral"}
                    dot
                    className="hidden sm:inline-flex"
                  >
                    {PARTNER_STATUS_LABELS[partner.status]}
                  </StatusBadge>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-surface-muted rounded-inset overflow-hidden">
            <p className="text-foreground-muted px-4 pt-3 pb-1 text-xs font-medium">
              Operational alerts
            </p>
            <ul>
              {previewAlerts.map((alert) => (
                <li key={alert.id} className="flex items-start gap-3 px-4 py-3">
                  <span
                    className={cn(
                      "mt-1.5 size-1.5 shrink-0 rounded-full",
                      alert.severity === "critical"
                        ? "bg-destructive"
                        : "bg-warning",
                    )}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="text-foreground block text-sm font-medium">
                      {alert.title}
                    </span>
                    <span className="text-foreground-muted block truncate text-xs">
                      {alert.detail}
                    </span>
                  </span>
                  <StatusBadge
                    tone={severityTone[alert.severity] ?? "neutral"}
                    className="hidden sm:inline-flex"
                  >
                    {alert.severity}
                  </StatusBadge>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
