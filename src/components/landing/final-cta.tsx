import Link from "next/link";

import { Button } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="bg-card border-border/80 rounded-xl border px-6 py-14 text-center shadow-sm sm:px-12">
          <h2 className="text-foreground mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Build a business that can keep moving without you.
          </h2>
          <p className="text-foreground-muted mx-auto mt-5 max-w-prose">
            Set up your plan in an afternoon. Adjust it as the business changes.
          </p>
          <div className="mt-8 flex justify-center">
            <Button asChild size="lg">
              <Link href="/dashboard/continuity">
                Create your Continuity plan
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
