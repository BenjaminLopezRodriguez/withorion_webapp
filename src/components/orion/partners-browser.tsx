"use client";

import { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal, Users } from "lucide-react";
import { toast } from "sonner";

import { BenchRow, type BenchPerson } from "@/components/orion/bench-row";
import { EmptyState } from "@/components/orion/empty-state";
import { PartnerCard } from "@/components/orion/partner-card";
import { PartnerProfile } from "@/components/orion/partner-profile";
import { SectionHeader } from "@/components/orion/section-header";
import { Surface } from "@/components/orion/surface";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  TRUST_STAGES,
  TRUST_STAGE_LABELS,
  type BusinessMember,
  type PartnerConnection,
  type PartnerProfile as Profile,
  type TrustStage,
} from "@/lib/types";
import { lowerFirst } from "@/lib/utils";

const STORAGE_KEY = "orion.partner-connections";
const ALL = "all";

type ConnectionState = Record<string, { stage: TrustStage; saved: boolean }>;

interface Filters {
  q: string;
  industry: string;
  location: string;
  availability: string;
  years: string;
  skill: string;
  relationship: string;
}

const EMPTY_FILTERS: Filters = {
  q: "",
  industry: ALL,
  location: ALL,
  availability: ALL,
  years: ALL,
  skill: ALL,
  relationship: ALL,
};

const YEAR_BUCKETS = [
  { value: "3", label: "3+ years" },
  { value: "8", label: "8+ years" },
  { value: "15", label: "15+ years" },
];

function unique(values: string[]) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

function isConnected(stage: TrustStage) {
  return TRUST_STAGES.indexOf(stage) >= TRUST_STAGES.indexOf("connected");
}

function parseStored(raw: string): ConnectionState {
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== "object" || parsed === null) return {};
  const out: ConnectionState = {};
  for (const [id, value] of Object.entries(parsed as Record<string, unknown>)) {
    if (typeof value !== "object" || value === null) continue;
    const { stage, saved } = value as { stage?: unknown; saved?: unknown };
    if (
      typeof stage === "string" &&
      (TRUST_STAGES as readonly string[]).includes(stage) &&
      typeof saved === "boolean"
    ) {
      out[id] = { stage: stage as TrustStage, saved };
    }
  }
  return out;
}

/** Internal employee → the same bench shape as an external partner (§66). */
function memberToBench(member: BusinessMember): BenchPerson | null {
  const track = member.operatorTrack;
  if (!track) return null;
  return {
    id: member.id,
    name: member.name,
    role: member.title,
    source: "internal",
    stage: track.stage,
    evidence: [
      `${track.ownerAbsenceShifts} shifts run with you off-site, ${track.supervisedShifts} supervised`,
      `Trained on ${track.trainingComplete.join(", ").toLowerCase()}`,
    ],
    gaps: track.gaps,
    nextAction: track.nextMilestone,
    availability: member.onShift ? "On shift now" : "Off shift",
  };
}

function partnerToBench(partner: Profile, stage: TrustStage): BenchPerson {
  const assignment = partner.previousAssignments[0];
  return {
    id: partner.id,
    name: partner.name,
    role: partner.currentRole,
    source: "partner",
    stage,
    evidence: [
      `${partner.businessesAssisted} recorded assignments over ${partner.yearsOperating} years`,
      assignment
        ? `${assignment.business}: ${assignment.duration} — ${lowerFirst(assignment.outcome)}`
        : "No assignment history recorded",
      `Reputation ${partner.reputationScore} from ${lowerFirst(partner.reputationBasis)}`,
    ],
    gaps: [],
    nextAction:
      stage === "backup_operator"
        ? "Confirm availability"
        : "Invite for a trial shift",
    availability: partner.availability,
  };
}

interface PartnersBrowserProps {
  partners: Profile[];
  connections: PartnerConnection[];
  members: BusinessMember[];
}

export function PartnersBrowser({
  partners,
  connections,
  members,
}: PartnersBrowserProps) {
  const initial = useMemo<ConnectionState>(() => {
    const base: ConnectionState = {};
    for (const p of partners)
      base[p.id] = { stage: "discovered", saved: false };
    for (const c of connections)
      base[c.partnerId] = { stage: c.stage, saved: c.saved };
    return base;
  }, [partners, connections]);

  const [state, setState] = useState<ConnectionState>(initial);
  const [hydrated, setHydrated] = useState(false);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openPartnerId, setOpenPartnerId] = useState<string | null>(null);

  // Read persisted state after mount only — never during render.
  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        setState((prev) => ({ ...prev, ...parseStored(raw) }));
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const options = useMemo(
    () => ({
      industries: unique(partners.flatMap((p) => p.industries)),
      locations: unique(partners.map((p) => p.location)),
      availabilities: unique(partners.map((p) => p.availability)),
      skills: unique(partners.flatMap((p) => p.verifiedSkills)),
    }),
    [partners],
  );

  /* The bench is the useful default: everyone who could actually cover you,
     internal and external, ranked by how far up the ladder they are (§66, A5). */
  const bench = useMemo<BenchPerson[]>(() => {
    const internal = members
      .map(memberToBench)
      .filter((p): p is BenchPerson => p !== null);
    const external = partners
      .filter((p) => isConnected(state[p.id]?.stage ?? "discovered"))
      .map((p) => partnerToBench(p, state[p.id]?.stage ?? "connected"));
    return [...internal, ...external].sort(
      (a, b) => TRUST_STAGES.indexOf(b.stage) - TRUST_STAGES.indexOf(a.stage),
    );
  }, [members, partners, state]);

  const advancedCount = [
    filters.industry,
    filters.location,
    filters.years,
    filters.skill,
    filters.relationship,
  ].filter((v) => v !== ALL).length;

  const activeCount =
    (filters.q.trim() ? 1 : 0) +
    advancedCount +
    (filters.availability !== ALL ? 1 : 0);

  const matched = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return partners.filter((p) => {
      const stage = state[p.id]?.stage ?? "discovered";
      if (q && !`${p.name} ${p.currentRole} ${p.bio}`.toLowerCase().includes(q))
        return false;
      if (filters.industry !== ALL && !p.industries.includes(filters.industry))
        return false;
      if (filters.location !== ALL && p.location !== filters.location)
        return false;
      if (
        filters.availability !== ALL &&
        p.availability !== filters.availability
      )
        return false;
      if (filters.years !== ALL && p.yearsOperating < Number(filters.years))
        return false;
      if (filters.skill !== ALL && !p.verifiedSkills.includes(filters.skill))
        return false;
      if (filters.relationship !== ALL && stage !== filters.relationship)
        return false;
      return true;
    });
  }, [partners, state, filters]);

  const saved = partners.filter((p) => state[p.id]?.saved);
  const openPartner = partners.find((p) => p.id === openPartnerId) ?? null;

  function connect(p: Profile) {
    const previous = state[p.id]?.stage ?? "discovered";
    setState((prev) => {
      const entry = prev[p.id] ?? {
        stage: "discovered" as TrustStage,
        saved: false,
      };
      if (isConnected(entry.stage)) return prev;
      return { ...prev, [p.id]: { ...entry, stage: "connected" } };
    });
    // What changed, and how to undo it (§46, §50).
    toast.success(`Connection request sent to ${p.name}`, {
      description: "They join your bench as Connected once they accept.",
      action: {
        label: "Undo",
        onClick: () =>
          setState((prev) => ({
            ...prev,
            [p.id]: {
              stage: previous,
              saved: prev[p.id]?.saved ?? false,
            },
          })),
      },
    });
  }

  function toggleSave(p: Profile) {
    const nowSaved = !(state[p.id]?.saved ?? false);
    setState((prev) => {
      const entry = prev[p.id] ?? {
        stage: "discovered" as TrustStage,
        saved: false,
      };
      return { ...prev, [p.id]: { ...entry, saved: nowSaved } };
    });
    toast(nowSaved ? `Saved ${p.name}` : `Removed ${p.name} from saved`);
  }

  function invite(name: string) {
    toast.success(`Trial shift invitation sent to ${name}`, {
      description:
        "Working a shift together is what moves someone up the ladder.",
    });
  }

  const clear = () => setFilters(EMPTY_FILTERS);

  function grid(list: Profile[], emptyDescription: string) {
    if (list.length === 0) {
      return (
        <EmptyState
          icon={Users}
          tone="filtered"
          title="No operators match"
          description={emptyDescription}
          action={
            activeCount > 0 ? (
              <Button variant="outline" onClick={clear}>
                Clear {activeCount} filter{activeCount === 1 ? "" : "s"}
              </Button>
            ) : undefined
          }
        />
      );
    }
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {list.map((p) => {
          const entry = state[p.id] ?? {
            stage: "discovered" as TrustStage,
            saved: false,
          };
          return (
            <PartnerCard
              key={p.id}
              partner={p}
              stage={entry.stage}
              saved={entry.saved}
              connected={isConnected(entry.stage)}
              onView={() => setOpenPartnerId(p.id)}
              onConnect={() => connect(p)}
              onSave={() => toggleSave(p)}
              onInvite={() => invite(p.name)}
            />
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="bench" className="space-y-6">
        {/* The segmented control scrolls inside its own track on narrow
            screens rather than widening the page (§"Responsive"). */}
        <div className="max-w-full overflow-x-auto">
          <TabsList>
            <TabsTrigger value="bench">Your bench ({bench.length})</TabsTrigger>
            <TabsTrigger value="find">Find operators</TabsTrigger>
            <TabsTrigger value="saved">Saved ({saved.length})</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="bench" className="space-y-6">
          <SectionHeader
            title="Who could cover you"
            description="Your own team and your connected partners, ranked by how much they have actually run."
          />
          {bench.length === 0 ? (
            <EmptyState
              icon={Users}
              title="Nobody on your bench yet"
              description="Connect with an operator, or start developing a manager toward covering shifts."
            />
          ) : (
            /* One rounded roster surface. Rows are separated by a hairline and
               hover only — no per-person card, no repeated outlines (§35: cards
               for identity, but a bench is one scannable list). */
            <Surface pad="none">
              <div className="divide-border/70 divide-y">
                {bench.map((person) => (
                  <BenchRow
                    key={person.id}
                    person={person}
                    onOpen={
                      person.source === "partner"
                        ? (p) => setOpenPartnerId(p.id)
                        : undefined
                    }
                    onAction={(p) =>
                      p.source === "internal"
                        ? toast.success(`Milestone scheduled for ${p.name}`, {
                            description: p.nextAction,
                          })
                        : invite(p.name)
                    }
                  />
                ))}
              </div>
            </Surface>
          )}
        </TabsContent>

        <TabsContent value="find" className="space-y-6">
          {/* Two filters visible, the rest behind one control — Hick's Law and
              progressive disclosure (§21). Seven always-on selects was the
              option-paralysis case the standard names. */}
          <div role="search" className="flex flex-wrap items-end gap-3">
            <div className="min-w-48 flex-1 space-y-1.5 sm:max-w-xs">
              <Label htmlFor="partner-search">Search</Label>
              <Input
                id="partner-search"
                type="search"
                placeholder="Name, role, or background"
                value={filters.q}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, q: e.target.value }))
                }
              />
            </div>
            <div className="w-full space-y-1.5 sm:w-56">
              <Label htmlFor="filter-availability">Availability</Label>
              <Select
                value={filters.availability}
                onValueChange={(availability) =>
                  setFilters((f) => ({ ...f, availability }))
                }
              >
                <SelectTrigger id="filter-availability" className="w-full">
                  <SelectValue placeholder="Any availability" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>Any availability</SelectItem>
                  {options.availabilities.map((a) => (
                    <SelectItem key={a} value={a}>
                      {a}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" onClick={() => setFiltersOpen(true)}>
              <SlidersHorizontal aria-hidden />
              More filters
              {advancedCount > 0 ? ` (${advancedCount})` : ""}
            </Button>
            {activeCount > 0 ? (
              <Button variant="ghost" onClick={clear}>
                Clear all
              </Button>
            ) : null}
            <p
              className="text-foreground-muted w-full text-sm"
              aria-live="polite"
            >
              {matched.length} of {partners.length} operators
              {activeCount > 0
                ? ` · ${activeCount} filter${activeCount === 1 ? "" : "s"} applied`
                : ""}
            </p>
          </div>

          {grid(
            matched,
            "Widen the search to find operators who could become coverage later.",
          )}
        </TabsContent>

        <TabsContent value="saved">
          {grid(
            saved,
            "Save an operator from Find operators to keep them here.",
          )}
        </TabsContent>
      </Tabs>

      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent
          side="right"
          className="w-full overflow-y-auto sm:max-w-sm"
        >
          <SheetHeader>
            <SheetTitle>More filters</SheetTitle>
            <SheetDescription>
              Narrow the network to operators who fit your business.
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-4 px-4 pb-6">
            <AdvancedFilters
              filters={filters}
              options={options}
              onChange={(patch) => setFilters((f) => ({ ...f, ...patch }))}
            />
            <div className="flex gap-2">
              <Button variant="outline" onClick={clear} className="flex-1">
                Clear
              </Button>
              <Button onClick={() => setFiltersOpen(false)} className="flex-1">
                Show {matched.length}
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet
        open={openPartner !== null}
        onOpenChange={(open) => !open && setOpenPartnerId(null)}
      >
        <SheetContent
          side="right"
          className="w-full overflow-y-auto sm:max-w-md"
        >
          {openPartner ? (
            <>
              <SheetHeader>
                <SheetTitle>{openPartner.name}</SheetTitle>
                <SheetDescription>
                  {openPartner.currentRole} · {openPartner.location} ·{" "}
                  {openPartner.proximityMiles} mi away
                </SheetDescription>
              </SheetHeader>
              <div className="px-4 pb-6">
                <PartnerProfile
                  partner={openPartner}
                  stage={state[openPartner.id]?.stage ?? "discovered"}
                  connected={isConnected(
                    state[openPartner.id]?.stage ?? "discovered",
                  )}
                  onConnect={() => connect(openPartner)}
                />
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}

interface AdvancedFiltersProps {
  filters: Filters;
  options: {
    industries: string[];
    locations: string[];
    availabilities: string[];
    skills: string[];
  };
  onChange: (patch: Partial<Filters>) => void;
}

function AdvancedFilters({ filters, options, onChange }: AdvancedFiltersProps) {
  return (
    <div className="space-y-4">
      <FilterSelect
        id="filter-industry"
        label="Industry"
        value={filters.industry}
        anyLabel="Any industry"
        options={options.industries}
        onValueChange={(industry) => onChange({ industry })}
      />
      <FilterSelect
        id="filter-location"
        label="Location"
        value={filters.location}
        anyLabel="Any location"
        options={options.locations}
        onValueChange={(location) => onChange({ location })}
      />
      <FilterSelect
        id="filter-years"
        label="Years operating"
        value={filters.years}
        anyLabel="Any experience"
        options={YEAR_BUCKETS}
        onValueChange={(years) => onChange({ years })}
      />
      <FilterSelect
        id="filter-skill"
        label="Demonstrated skill"
        value={filters.skill}
        anyLabel="Any skill"
        options={options.skills}
        onValueChange={(skill) => onChange({ skill })}
      />
      <FilterSelect
        id="filter-relationship"
        label="Relationship stage"
        value={filters.relationship}
        anyLabel="Any stage"
        options={TRUST_STAGES.map((s) => ({
          value: s,
          label: TRUST_STAGE_LABELS[s],
        }))}
        onValueChange={(relationship) => onChange({ relationship })}
      />
    </div>
  );
}

function FilterSelect({
  id,
  label,
  value,
  anyLabel,
  options,
  onValueChange,
}: {
  id: string;
  label: string;
  value: string;
  anyLabel: string;
  options: (string | { value: string; label: string })[];
  onValueChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder={anyLabel} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{anyLabel}</SelectItem>
          {options.map((o) => {
            const v = typeof o === "string" ? o : o.value;
            const l = typeof o === "string" ? o : o.label;
            return (
              <SelectItem key={v} value={v}>
                {l}
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
}
