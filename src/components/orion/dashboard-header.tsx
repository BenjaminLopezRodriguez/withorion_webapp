"use client";

import { Bell, LogOut, Search, Settings, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { CommandPalette } from "@/components/orion/command-palette";
import { ThemeToggle } from "@/components/orion/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { alerts } from "@/lib/mock-data";
import type { User } from "@/lib/types";
import { initials } from "@/lib/utils";

const routes = [
  { href: "/dashboard/operations", label: "Operations" },
  { href: "/dashboard/partners", label: "Partners" },
  { href: "/dashboard/continuity", label: "Continuity" },
  { href: "/dashboard/settings", label: "Settings" },
];

export function DashboardHeader({
  user,
  signOutAction,
}: {
  user: User;
  signOutAction: () => Promise<void>;
}) {
  const pathname = usePathname();
  const [commandOpen, setCommandOpen] = useState(false);
  const current = routes.find((r) => pathname.startsWith(r.href));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Canvas-coloured and borderless: the shell reads as one calm field with
  // surfaces placed on it, not as stacked bordered slabs. The page title is not
  // repeated here — it is already the h1 immediately below (§29).
  return (
    <header className="bg-canvas/85 sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 px-4 backdrop-blur-sm sm:px-6">
      <SidebarTrigger className="-ml-1" />
      <span className="sr-only" aria-live="polite">
        {current?.label ?? "Dashboard"}
      </span>

      <div className="ml-auto flex items-center gap-1.5">
        {/* Search presents as a rounded command surface, not a form control. */}
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          className="bg-surface text-foreground-muted rounded-chip hover:bg-surface-muted transition-orion h-control-md hidden w-56 items-center gap-2.5 pr-2 pl-4 text-sm shadow-xs sm:flex"
        >
          <Search className="size-4 shrink-0" aria-hidden />
          Search
          <kbd className="bg-surface-muted text-foreground-muted rounded-compact ml-auto px-2 py-1 text-[11px] font-medium">
            ⌘K
          </kbd>
        </button>
        <Button
          variant="ghost"
          size="icon"
          className="sm:hidden"
          onClick={() => setCommandOpen(true)}
          aria-label="Search"
        >
          <Search className="size-4" aria-hidden />
        </Button>

        <ThemeToggle />

        {/* A bell that signals unread items must open them — a control that
            advertises state and does nothing violates Norman's signifier. */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              aria-label={`Notifications, ${alerts.length} needing attention`}
            >
              <Bell className="size-4" aria-hidden />
              {alerts.length > 0 ? (
                <span className="bg-primary absolute top-2.5 right-2.5 size-2 rounded-full" />
              ) : null}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="text-foreground-muted text-xs font-normal">
              {alerts.length} risks need attention
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {alerts.map((alert) => (
              <DropdownMenuItem key={alert.id} asChild>
                <Link
                  href={alert.href}
                  className="flex-col items-start gap-0.5"
                >
                  <span className="text-foreground text-sm font-medium">
                    {alert.title}
                  </span>
                  <span className="text-foreground-muted text-xs whitespace-normal">
                    {alert.consequence}
                  </span>
                </Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              aria-label={`Account menu for ${user.name}`}
            >
              <Avatar className="size-8">
                <AvatarFallback className="bg-primary-soft text-primary-strong text-xs font-medium">
                  {initials(user.name)}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-foreground-muted truncate text-xs">
                {user.email}
              </p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard/settings">
                <UserRound aria-hidden />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/dashboard/settings">
                <Settings aria-hidden />
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              {/* Sign-out mutates state — POST server action, never a GET link. */}
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="flex w-full items-center gap-2"
                >
                  <LogOut aria-hidden className="size-4" />
                  Sign out
                </button>
              </form>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </header>
  );
}
