import Link from "next/link";

import { Button } from "@/components/ui/button";
import { OrionMark } from "@/components/orion/orion-mark";
import { MobileNav } from "@/components/landing/mobile-nav";
import { navLinks } from "@/components/landing/nav-links";

export function SiteHeader() {
  // Minimal navigation, no hard rule: the reference sites that read as
  // confident all use text-only nav on an unbroken canvas.
  return (
    <header className="bg-canvas/85 sticky top-0 z-40 backdrop-blur-sm">
      <div className="mx-auto flex h-20 max-w-6xl items-center gap-6 px-6">
        <Link
          href="/"
          aria-label="Orion home"
          className="rounded-control h-control-md flex items-center"
        >
          <OrionMark showName />
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-foreground-muted hover:text-foreground hover:bg-surface-muted rounded-control transition-orion h-control-md flex items-center px-3.5 text-sm font-medium"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/dashboard"
            className="text-foreground-muted hover:text-foreground rounded-control transition-orion h-control-md hidden items-center px-3.5 text-sm font-medium md:inline-flex"
          >
            Sign in
          </Link>
          <Button asChild className="hidden md:inline-flex">
            <Link href="/dashboard">Get started</Link>
          </Button>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
