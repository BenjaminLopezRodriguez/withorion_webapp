"use client";

import {
  Check,
  ChevronsUpDown,
  LifeBuoy,
  Settings,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { OrionMark } from "@/components/orion/orion-mark";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import type { Business } from "@/lib/types";

const navItems = [
  { title: "Operations", href: "/dashboard/operations", icon: Store },
  { title: "Partners", href: "/dashboard/partners", icon: Users },
  { title: "Continuity", href: "/dashboard/continuity", icon: ShieldCheck },
  { title: "Settings", href: "/dashboard/settings", icon: Settings },
] as const;

export function AppSidebar({ businesses }: { businesses: Business[] }) {
  const pathname = usePathname();
  const [activeId, setActiveId] = useState(businesses[0]?.id);
  const active = businesses.find((b) => b.id === activeId) ?? businesses[0];

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="gap-3 px-3 pt-3">
        <div className="flex h-9 items-center px-1.5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <OrionMark className="group-data-[collapsible=icon]:[&>span:last-child]:hidden" />
        </div>

        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                {/* The current business is a compact identity object on its own
                    inset surface, not a generic select input. */}
                <SidebarMenuButton
                  size="lg"
                  className="bg-surface rounded-inset shadow-xs group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:shadow-none"
                  aria-label={`Current business: ${active?.name}. Switch business`}
                >
                  <div className="bg-primary-soft text-primary-strong rounded-compact flex aspect-square size-8 items-center justify-center">
                    <Store className="size-4" aria-hidden />
                  </div>
                  <div className="grid flex-1 text-left leading-tight">
                    <span className="truncate text-sm font-medium">
                      {active?.name}
                    </span>
                    <span className="text-foreground-muted truncate text-xs">
                      {active?.location}
                    </span>
                  </div>
                  <ChevronsUpDown
                    className="text-foreground-faint ml-auto size-4"
                    aria-hidden
                  />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-64">
                <DropdownMenuLabel className="text-foreground-muted text-xs">
                  Businesses
                </DropdownMenuLabel>
                {businesses.map((b) => (
                  <DropdownMenuItem
                    key={b.id}
                    onSelect={() => setActiveId(b.id)}
                    className="gap-2"
                  >
                    <span className="flex-1 truncate">{b.name}</span>
                    {b.id === active?.id ? (
                      <Check
                        className="text-primary-strong size-4"
                        aria-hidden
                      />
                    ) : null}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem>Add a business</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="px-3">
        <SidebarGroup className="px-0">
          <SidebarGroupLabel className="text-foreground-muted px-2.5">
            Workspace
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = pathname.startsWith(item.href);
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                    >
                      <Link
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                      >
                        <item.icon aria-hidden />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="px-3 pb-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Help and support">
              <a href="mailto:support@orion.example">
                <LifeBuoy aria-hidden />
                <span>Help and support</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
