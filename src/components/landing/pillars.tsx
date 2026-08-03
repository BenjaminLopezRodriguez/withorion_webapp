import { Activity, ShieldCheck, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

const pillars: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Activity,
    title: "Operations",
    body: "Understand what is happening across the business.",
  },
  {
    icon: Users,
    title: "Partners",
    body: "Build relationships with qualified operators before they are urgently needed.",
  },
  {
    icon: ShieldCheck,
    title: "Continuity",
    body: "Define how the business should operate during illness, burnout, leave, or emergencies.",
  },
];

export function Pillars() {
  return (
    <section id="product" className="scroll-mt-20 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <h2 className="text-foreground max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Three things, done properly.
        </h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {pillars.map(({ icon: Icon, title, body }) => (
            <Card key={title} className="border-border/80 shadow-sm">
              <CardContent className="px-6">
                <span className="bg-primary-soft text-primary-strong flex size-10 items-center justify-center rounded-lg">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="text-foreground mt-5 text-base font-semibold tracking-tight">
                  {title}
                </h3>
                <p className="text-foreground-muted mt-2 text-sm leading-relaxed">
                  {body}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
