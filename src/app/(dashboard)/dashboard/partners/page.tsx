import type { Metadata } from "next";

import { PartnersBrowser } from "@/components/orion/partners-browser";
import { SectionHeader } from "@/components/orion/section-header";
import { connections, members, partners } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Partners",
};

export default function PartnersPage() {
  return (
    <div className="space-y-8">
      <SectionHeader
        as="h1"
        title="Partners"
        description="Develop the people who could run your business — your own team first, the operator network second."
      />
      <PartnersBrowser
        partners={partners}
        connections={connections}
        members={members}
      />
    </div>
  );
}
