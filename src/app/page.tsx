import type { Metadata } from "next";

import { SiteHeader } from "@/components/landing/site-header";
import { Hero } from "@/components/landing/hero";
import { TrustStatement } from "@/components/landing/trust-statement";
import { Pillars } from "@/components/landing/pillars";
import { HowItWorks } from "@/components/landing/how-it-works";
import { OperatorPathway } from "@/components/landing/operator-pathway";
import { Pricing } from "@/components/landing/pricing";
import { FinalCta } from "@/components/landing/final-cta";
import { SiteFooter } from "@/components/landing/site-footer";

export const metadata: Metadata = {
  title: "Orion — Get a partner on demand",
  description:
    "Orion helps business owners understand operations, build trusted relationships with qualified operators, and prepare the business to keep running when they cannot.",
};

export default function HomePage() {
  return (
    <>
      <a
        href="#main"
        className="bg-card text-foreground border-border sr-only rounded-md border px-4 py-2 text-sm font-medium focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">
        <Hero />
        <TrustStatement />
        <Pillars />
        <HowItWorks />
        <OperatorPathway />
        <Pricing />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
