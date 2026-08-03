"use client";

import {
  ArrowRight,
  CornerDownLeft,
  Search,
  ShieldCheck,
  Store,
  UserRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { fuzzyScore } from "@/lib/fuzzy";
import { alerts, members, partners, scenarios } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface Command {
  id: string;
  label: string;
  /** Extra words the owner might type — matched, not displayed. */
  keywords: string;
  group: string;
  href: string;
  icon: LucideIcon;
}

/**
 * A real command palette (docs/ux-research-2026.md §4, L1): fuzzy subsequence
 * match, arrow-key traversal, Enter to execute. Entries are named the way a
 * shop owner would say them, not the way the schema names them.
 */
const commands: Command[] = [
  {
    id: "nav-operations",
    label: "Operations",
    keywords: "dashboard home today numbers readiness",
    group: "Go to",
    href: "/dashboard/operations",
    icon: Store,
  },
  {
    id: "nav-partners",
    label: "Partners",
    keywords: "operators people cover backup find someone",
    group: "Go to",
    href: "/dashboard/partners",
    icon: UserRound,
  },
  {
    id: "nav-continuity",
    label: "Continuity",
    keywords: "plan absence leave succession rules permissions",
    group: "Go to",
    href: "/dashboard/continuity",
    icon: ShieldCheck,
  },
  {
    id: "nav-settings",
    label: "Settings",
    keywords: "account billing contacts security profile",
    group: "Go to",
    href: "/dashboard/settings",
    icon: Store,
  },
  ...alerts.map((a): Command => ({
    id: `act-${a.id}`,
    label: a.action,
    keywords: `${a.title} ${a.category} risk fix resolve`,
    group: "Do",
    href: a.href,
    icon: ArrowRight,
  })),
  {
    id: "act-drill",
    label: "Run a one-day absence drill",
    keywords: "test rehearse practice continuity absence drill",
    group: "Do",
    href: "/dashboard/continuity",
    icon: ArrowRight,
  },
  // Internal people are searchable alongside partners — they are operator
  // candidates, not just staff records (ruleset §66).
  ...members
    .filter((m) => m.operatorTrack)
    .map((m): Command => ({
      id: `mem-${m.id}`,
      label: m.name,
      keywords: `${m.title} team staff internal operator candidate bench`,
      group: "People",
      href: "/dashboard/partners",
      icon: UserRound,
    })),
  ...partners.map((p): Command => ({
    id: `ptr-${p.id}`,
    label: p.name,
    keywords: `${p.currentRole} ${p.location} ${p.industries.join(" ")} partner operator bench`,
    group: "People",
    href: "/dashboard/partners",
    icon: UserRound,
  })),
  ...scenarios.map((s): Command => ({
    id: `scn-${s.key}`,
    label: s.name,
    keywords: `${s.trigger} scenario continuity plan`,
    group: "Scenarios",
    href: "/dashboard/continuity",
    icon: ShieldCheck,
  })),
];

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const results = useMemo(() => {
    const scored = commands
      .map((c) => {
        const label = fuzzyScore(c.label, query);
        const keywords = label === null ? fuzzyScore(c.keywords, query) : null;
        const best = label ?? (keywords === null ? null : keywords + 2000);
        return best === null ? null : { command: c, rank: best };
      })
      .filter((r): r is { command: Command; rank: number } => r !== null)
      .sort((a, b) => a.rank - b.rank)
      .slice(0, 12)
      .map((r) => r.command);
    return scored;
  }, [query]);

  useEffect(() => {
    setCursor(0);
  }, [query]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  // Keep the highlighted row in view during keyboard traversal.
  useEffect(() => {
    listRef.current?.children[cursor]?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  const run = (command: Command) => {
    onOpenChange(false);
    router.push(command.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => (results.length ? (c + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) =>
        results.length ? (c - 1 + results.length) % results.length : 0,
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const selected = results[cursor];
      if (selected) run(selected);
    }
  };

  let lastGroup = "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="gap-0 overflow-hidden p-0 sm:max-w-xl"
      >
        <DialogTitle className="sr-only">Search Orion</DialogTitle>
        <DialogDescription className="sr-only">
          Search pages, partners, scenarios, and actions. Use the arrow keys to
          move and Enter to open.
        </DialogDescription>

        <div className="flex items-center gap-2.5 border-b px-4">
          <Search
            className="text-foreground-muted size-4 shrink-0"
            aria-hidden
          />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search or type what you want to do…"
            aria-label="Search Orion"
            aria-controls="command-results"
            className="placeholder:text-foreground-muted h-12 w-full bg-transparent text-sm outline-none"
          />
        </div>

        {results.length === 0 ? (
          <p className="text-foreground-muted px-4 py-8 text-center text-sm">
            Nothing matches “{query}”.
          </p>
        ) : (
          <ul
            id="command-results"
            ref={listRef}
            role="listbox"
            aria-label="Results"
            className="max-h-80 overflow-y-auto p-2"
          >
            {results.map((command, i) => {
              const showGroup = command.group !== lastGroup;
              lastGroup = command.group;
              return (
                <li key={command.id} role="presentation">
                  {showGroup ? (
                    <p className="text-foreground-muted px-2 pt-3 pb-1 text-xs font-medium first:pt-1">
                      {command.group}
                    </p>
                  ) : null}
                  <button
                    type="button"
                    role="option"
                    aria-selected={i === cursor}
                    onMouseMove={() => setCursor(i)}
                    onClick={() => run(command)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left text-sm",
                      i === cursor && "bg-accent text-accent-foreground",
                    )}
                  >
                    <command.icon
                      className="text-foreground-muted size-4 shrink-0"
                      aria-hidden
                    />
                    <span className="truncate">{command.label}</span>
                    {i === cursor ? (
                      <CornerDownLeft
                        className="text-foreground-muted ml-auto size-3.5 shrink-0"
                        aria-hidden
                      />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
