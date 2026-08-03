"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";

import { SectionHeader } from "@/components/orion/section-header";
import { StatusBadge } from "@/components/orion/status-badge";
import {
  SUBSCRIPTION_TIERS,
  SubscriptionCard,
} from "@/components/orion/subscription-card";
import { ValueSlider } from "@/components/orion/value-slider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  auditEvents,
  business,
  currentUser,
  members,
  sessions,
  subscription,
} from "@/lib/mock-data";
import {
  TRUST_STAGE_LABELS,
  type BusinessMember,
  type PlanTier,
} from "@/lib/types";

const SECTIONS = [
  { value: "business", label: "Business" },
  { value: "team", label: "Team" },
  { value: "billing", label: "Billing" },
  { value: "notifications", label: "Notifications" },
  { value: "security", label: "Security" },
] as const;

export function SettingsTabs() {
  return (
    <Tabs defaultValue="business" className="gap-6">
      {/* Horizontal scroll keeps the five triggers on one row on small screens. */}
      <div className="max-w-full overflow-x-auto pb-1">
        <TabsList className="w-max">
          {SECTIONS.map((s) => (
            <TabsTrigger key={s.value} value={s.value}>
              {s.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {/* Forms are capped at ~830px (ruleset §31: 760–900px). Left-aligned, not
          centred, so the eye keeps one scan line down the page. */}
      <TabsContent value="business" className="max-w-form">
        <BusinessSection />
      </TabsContent>
      <TabsContent value="team" className="max-w-4xl">
        <TeamSection />
      </TabsContent>
      <TabsContent value="billing">
        <BillingSection />
      </TabsContent>
      <TabsContent value="notifications" className="max-w-form">
        <NotificationsSection />
      </TabsContent>
      <TabsContent value="security" className="max-w-form">
        <SecuritySection />
      </TabsContent>
    </Tabs>
  );
}

/* ------------------------------------------------------------------ Business */

const REVENUE_RANGES = [
  "Under $150K",
  "$150K – $300K",
  "$300K – $750K",
  "$750K – $1M",
  "$1M – $3M",
  "Over $3M",
];

function BusinessSection() {
  const id = useId();
  const [form, setForm] = useState({
    name: business.name,
    type: business.type,
    location: business.location,
    owner: currentUser.name,
    hours: business.operatingHours,
    employees: String(business.employeeCount),
    revenue: business.annualRevenueRange,
  });

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  return (
    <Card>
      <CardContent className="p-6">
        <form
          className="space-y-6"
          onSubmit={(e) => {
            e.preventDefault();
            toast.success("Business details saved");
          }}
        >
          <SectionHeader
            as="h2"
            title="Business details"
            description="Used across continuity plans, partner matching, and handover documents."
          />

          {/* Grouped by the owner's mental model, not by table columns (§40). */}
          <fieldset className="space-y-5">
            <legend className="text-foreground-muted mb-4 text-xs font-medium tracking-wide uppercase">
              Identity
            </legend>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                id={`${id}-name`}
                label="Business name"
                value={form.name}
                onChange={(v) => set("name", v)}
              />
              <Field
                id={`${id}-type`}
                label="Business type"
                value={form.type}
                onChange={(v) => set("type", v)}
              />
              <Field
                id={`${id}-location`}
                label="Location"
                value={form.location}
                onChange={(v) => set("location", v)}
              />
              <Field
                id={`${id}-owner`}
                label="Owner"
                value={form.owner}
                onChange={(v) => set("owner", v)}
              />
            </div>
          </fieldset>

          <Separator />

          <fieldset className="space-y-5">
            <legend className="text-foreground-muted mb-4 text-xs font-medium tracking-wide uppercase">
              How the business runs
            </legend>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                id={`${id}-hours`}
                label="Operating hours"
                value={form.hours}
                onChange={(v) => set("hours", v)}
                hint="Sets the shift windows on your coverage plan."
              />
              <Field
                id={`${id}-employees`}
                label="Employee count"
                type="number"
                value={form.employees}
                onChange={(v) => set("employees", v)}
              />
              <div className="space-y-2">
                <Label htmlFor={`${id}-revenue`}>Annual revenue range</Label>
                <Select
                  value={form.revenue}
                  onValueChange={(v) => set("revenue", v)}
                >
                  <SelectTrigger id={`${id}-revenue`} className="w-full">
                    <SelectValue placeholder="Select a range" />
                  </SelectTrigger>
                  <SelectContent>
                    {REVENUE_RANGES.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {/* Sensitive field — say why it is asked for (§42). */}
                <p className="text-foreground-muted text-xs">
                  A range, never an exact figure. Used only to size your closure
                  exposure and recommend a plan. Visible to you and anyone you
                  invite as an owner.
                </p>
              </div>
            </div>
          </fieldset>

          <div className="flex justify-end">
            <Button type="submit">Save changes</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  hint?: string;
}) {
  return (
    <div className="space-y-2">
      {/* Labels above inputs, never placeholder-as-label (§41). */}
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={hint ? `${id}-hint` : undefined}
      />
      {hint ? (
        <p id={`${id}-hint`} className="text-foreground-muted text-xs">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------------------- Team */

const ROLE_LABELS: Record<BusinessMember["role"], string> = {
  owner: "Owner",
  manager: "Manager",
  staff: "Staff",
};

function TeamSection() {
  return (
    <Card>
      <CardContent className="space-y-6 p-6">
        <SectionHeader
          as="h2"
          title="Team"
          description={`Everyone with access to ${business.name} operations. Access here is not authority to act for the business.`}
          action={
            <Button
              variant="outline"
              onClick={() =>
                toast.info("Invitations are not connected yet", {
                  description:
                    "Team invites go live when billing is connected.",
                })
              }
            >
              Invite member
            </Button>
          }
        />

        {/* Table on wide screens, stacked rows on mobile. */}
        <div className="hidden sm:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Name</TableHead>
                <TableHead scope="col">Title</TableHead>
                <TableHead scope="col">Orion access</TableHead>
                <TableHead scope="col">Operator track</TableHead>
                <TableHead scope="col" className="text-right">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="font-medium">{m.name}</TableCell>
                  <TableCell className="text-foreground-muted">
                    {m.title}
                  </TableCell>
                  <TableCell className="text-foreground-muted">
                    {ROLE_LABELS[m.role]}
                  </TableCell>
                  {/* Internal people are operator candidates, not just rows in
                      a roster (§66) — surface the progression here too. */}
                  <TableCell className="text-foreground-muted">
                    {m.operatorTrack ? (
                      <Link
                        href="/dashboard/partners"
                        className="text-primary-strong underline-offset-4 hover:underline"
                      >
                        {TRUST_STAGE_LABELS[m.operatorTrack.stage]}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <ShiftBadge onShift={m.onShift} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <ul className="divide-border border-border divide-y rounded-lg border sm:hidden">
          {members.map((m) => (
            <li
              key={m.id}
              className="flex items-start justify-between gap-3 p-4"
            >
              <div className="space-y-0.5">
                <p className="text-foreground text-sm font-medium">{m.name}</p>
                <p className="text-foreground-muted text-sm">{m.title}</p>
                <p className="text-foreground-muted text-xs">
                  {ROLE_LABELS[m.role]}
                  {m.operatorTrack
                    ? ` · ${TRUST_STAGE_LABELS[m.operatorTrack.stage]}`
                    : ""}
                </p>
              </div>
              <ShiftBadge onShift={m.onShift} />
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function ShiftBadge({ onShift }: { onShift: boolean }) {
  return (
    <StatusBadge tone={onShift ? "success" : "neutral"} dot>
      {onShift ? "On shift" : "Off shift"}
    </StatusBadge>
  );
}

/* ------------------------------------------------------------------- Billing */

function BillingSection() {
  const [selected, setSelected] = useState<PlanTier>(subscription.tier);
  const [recommended, setRecommended] = useState<PlanTier | null>(null);

  function handleSelect(tier: PlanTier) {
    setSelected(tier);
    toast.success(
      tier === "legacy"
        ? "We'll reach out about Legacy"
        : `Selected the ${tier} plan`,
      {
        description:
          "No payment has been taken — billing is not connected yet.",
      },
    );
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        as="h2"
        title="Plan and billing"
        description={`Renews ${subscription.renewsAt} · ${subscription.seats} seats · ${subscription.status}`}
      />
      <div className="grid gap-4 lg:grid-cols-3">
        {SUBSCRIPTION_TIERS.map((t) => (
          <SubscriptionCard
            key={t.tier}
            {...t}
            current={t.tier === subscription.tier}
            recommended={recommended === t.tier && t.tier !== subscription.tier}
            selected={selected === t.tier}
            onSelect={handleSelect}
          />
        ))}
      </div>
      <ValueSlider onRecommendation={setRecommended} />
    </div>
  );
}

/* ------------------------------------------------------------- Notifications */

const NOTIFICATION_TYPES = [
  {
    key: "operational",
    label: "Operational alerts",
    hint: "Coverage gaps, inventory, and staffing issues",
  },
  {
    key: "continuity",
    label: "Continuity events",
    hint: "Rules triggering, permissions granted or revoked",
  },
  {
    key: "partner",
    label: "Partner activity",
    hint: "Availability changes and new introductions",
  },
  {
    key: "summary",
    label: "Weekly summary",
    hint: "A single digest every Monday morning",
  },
] as const;

type NotificationKey = (typeof NOTIFICATION_TYPES)[number]["key"];

const CHANNELS = ["Email", "SMS", "Push"];

function NotificationsSection() {
  const id = useId();
  const [enabled, setEnabled] = useState<Record<NotificationKey, boolean>>({
    operational: true,
    continuity: true,
    partner: false,
    summary: true,
  });
  const [channels, setChannels] = useState<Record<NotificationKey, string>>({
    operational: "SMS",
    continuity: "Email",
    partner: "Email",
    summary: "Email",
  });

  return (
    <Card>
      <CardContent className="space-y-6 p-6">
        <SectionHeader
          as="h2"
          title="Notifications"
          description="Choose what reaches you and where it lands."
          action={
            <Button
              onClick={() => toast.success("Notification preferences saved")}
            >
              Save preferences
            </Button>
          }
        />
        <div className="divide-border divide-y">
          {NOTIFICATION_TYPES.map((n) => (
            <div
              key={n.key}
              className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <Switch
                  id={`${id}-${n.key}`}
                  checked={enabled[n.key]}
                  onCheckedChange={(v) =>
                    setEnabled((s) => ({ ...s, [n.key]: v }))
                  }
                />
                <div className="space-y-0.5">
                  <Label htmlFor={`${id}-${n.key}`} className="py-1">
                    {n.label}
                  </Label>
                  <p className="text-foreground-muted text-sm">{n.hint}</p>
                </div>
              </div>
              <div className="space-y-1 sm:w-40">
                <Label
                  htmlFor={`${id}-${n.key}-channel`}
                  className="text-foreground-muted text-xs"
                >
                  Channel
                </Label>
                <Select
                  value={channels[n.key]}
                  onValueChange={(v) =>
                    setChannels((s) => ({ ...s, [n.key]: v }))
                  }
                  disabled={!enabled[n.key]}
                >
                  <SelectTrigger
                    id={`${id}-${n.key}-channel`}
                    className="w-full"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CHANNELS.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ------------------------------------------------------------------ Security */

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Los_Angeles",
});

function SecuritySection() {
  const id = useId();
  const [twoFactor, setTwoFactor] = useState(true);
  const [revoked, setRevoked] = useState<string[]>([]);

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Switch
              id={`${id}-2fa`}
              checked={twoFactor}
              onCheckedChange={(v) => {
                setTwoFactor(v);
                toast.success(
                  v
                    ? "Two-factor authentication enabled"
                    : "Two-factor authentication disabled",
                );
              }}
            />
            <div className="space-y-0.5">
              <Label htmlFor={`${id}-2fa`} className="py-1">
                Two-factor authentication
              </Label>
              <p className="text-foreground-muted text-sm">
                Required before a partner can be granted emergency access.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => toast.info("Two-factor setup is not connected yet")}
          >
            Configure
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-6">
          <SectionHeader
            as="h2"
            title="Active sessions"
            description="Devices currently signed in to your account."
          />
          <ul className="divide-border divide-y">
            {sessions.map((s) => {
              const isRevoked = revoked.includes(s.id);
              return (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="space-y-0.5">
                    <p className="text-foreground text-sm font-medium">
                      {s.device}
                    </p>
                    <p className="text-foreground-muted text-sm">
                      {isRevoked ? "Signed out" : s.lastActive}
                    </p>
                  </div>
                  {s.current ? (
                    <StatusBadge tone="primary">This device</StatusBadge>
                  ) : (
                    <Button
                      variant="outline"
                      disabled={isRevoked}
                      onClick={() => {
                        setRevoked((r) => [...r, s.id]);
                        toast.success(`Signed out of ${s.device}`);
                      }}
                    >
                      {isRevoked ? "Revoked" : "Revoke"}
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-6">
          <SectionHeader
            as="h2"
            title="Access log"
            description="Every emergency access grant and permission change is recorded."
          />
          <Separator />
          <ul className="space-y-4">
            {auditEvents.map((e) => (
              <li key={e.id} className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <p className="text-foreground text-sm font-medium">
                    {e.actor} · {e.action}
                  </p>
                  <time
                    dateTime={e.at}
                    className="text-foreground-muted text-xs tabular-nums"
                  >
                    {DATE_FORMAT.format(new Date(e.at))}
                  </time>
                </div>
                <p className="text-foreground-muted text-sm">{e.context}</p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
