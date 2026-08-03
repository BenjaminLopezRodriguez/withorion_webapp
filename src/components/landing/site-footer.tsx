import Link from "next/link";

import { OrionMark } from "@/components/orion/orion-mark";

const columns = [
  {
    heading: "Product",
    links: [
      { href: "#product", label: "Overview" },
      { href: "#how-it-works", label: "How it works" },
      { href: "#pricing", label: "Pricing" },
      { href: "/dashboard/continuity", label: "Continuity" },
    ],
  },
  {
    heading: "Network",
    links: [
      { href: "#for-operators", label: "For operators" },
      { href: "/dashboard/partners", label: "Partner network" },
      { href: "/dashboard", label: "Sign in" },
    ],
  },
  {
    heading: "Company",
    links: [
      { href: "#product", label: "About" },
      { href: "#product", label: "Privacy" },
      { href: "#product", label: "Terms" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-border/70 border-t py-14">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div>
          <OrionMark showName />
          <p className="text-foreground-muted mt-3 max-w-xs text-sm leading-relaxed">
            Operational visibility, trusted operators, and Continuity planning
            for owner-run businesses.
          </p>
        </div>

        {columns.map((column) => (
          <nav key={column.heading} aria-label={column.heading}>
            <h2 className="text-foreground text-sm font-semibold">
              {column.heading}
            </h2>
            <ul className="mt-3 space-y-2">
              {column.links.map((link) => (
                <li key={`${column.heading}-${link.label}`}>
                  <Link
                    href={link.href}
                    className="text-foreground-muted hover:text-foreground text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-border/70 mx-auto mt-12 max-w-6xl border-t px-6 pt-6">
        <p className="text-foreground-muted text-xs">
          © {new Date().getFullYear()} Orion. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
