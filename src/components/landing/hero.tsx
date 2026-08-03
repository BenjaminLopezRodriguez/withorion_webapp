import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ProductPreview } from "@/components/landing/product-preview";

export function Hero() {
  // Calm central composition: substantial whitespace, one editorial headline at
  // display weight, one dominant action. Not a bento grid.
  return (
    <section className="pt-28 pb-24 sm:pt-40 sm:pb-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-3xl">
          <h1 className="text-display text-editorial text-foreground text-balance">
            Get a partner on demand.
          </h1>
          <p className="text-foreground-muted mt-7 max-w-prose text-lg leading-relaxed sm:text-xl">
            Build trusted operating relationships before illness, burnout,
            leave, or succession makes them urgent.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/dashboard">Set up Orion</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/dashboard/partners">See how it works</Link>
            </Button>
          </div>
        </div>

        <div className="mt-20 sm:mt-24">
          <ProductPreview />
        </div>
      </div>
    </section>
  );
}
