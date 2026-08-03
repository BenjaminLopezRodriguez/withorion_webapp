import { AppSidebar } from "@/components/orion/app-sidebar";
import { DashboardHeader } from "@/components/orion/dashboard-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { signOutAction } from "@/app/auth/actions";
import { getSessionUser } from "@/lib/auth";
import { businesses } from "@/lib/mock-data";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  return (
    <SidebarProvider>
      {/* Keyboard-first access (ruleset §57): without this every page load
          costs a keyboard user a full pass through the sidebar and header. */}
      <a
        href="#main"
        className="bg-primary text-primary-foreground focus-visible:ring-ring sr-only z-50 rounded-md px-4 py-2 text-sm font-medium focus-visible:not-sr-only focus-visible:fixed focus-visible:top-3 focus-visible:left-3 focus-visible:ring-2"
      >
        Skip to main content
      </a>
      <AppSidebar businesses={businesses} />
      <SidebarInset>
        <DashboardHeader user={user} signOutAction={signOutAction} />
        {/* A plain div, not a second <main>: SidebarInset already renders the
            page's one main landmark, and nesting two is invalid (§55). This is
            just the skip-link target. */}
        <div
          id="main"
          tabIndex={-1}
          className="flex-1 px-4 pt-2 pb-16 focus-visible:outline-none sm:px-6 lg:px-8"
        >
          {/* Deliberate maximum width (ruleset §31). Wider content — tables,
              matrices, timelines — opts out locally. */}
          <div className="max-w-app mx-auto w-full">{children}</div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
