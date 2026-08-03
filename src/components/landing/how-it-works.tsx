const steps = [
  {
    title: "Connect your business",
    body: "Add your locations, team, vendors, and the systems you already use.",
  },
  {
    title: "Understand operations",
    body: "See the routines, dependencies, and single points of failure in one place.",
  },
  {
    title: "Build your partner network",
    body: "Meet qualified operators, work with them in small ways, and earn mutual trust.",
  },
  {
    title: "Create Continuity rules",
    body: "Decide in advance who steps in, what they can do, and when it takes effect.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-border/70 bg-muted/30 scroll-mt-20 border-y py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <h2 className="text-foreground max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          How it works
        </h2>

        <ol className="relative mt-12 grid gap-10 md:grid-cols-4 md:gap-8">
          {/* restrained connector line, desktop only */}
          <span
            aria-hidden
            className="bg-border absolute top-4 right-0 left-0 hidden h-px md:block"
          />
          {steps.map((step, index) => (
            <li key={step.title} className="relative">
              <span className="bg-background border-border text-foreground relative flex size-8 items-center justify-center rounded-full border text-sm font-semibold">
                {index + 1}
              </span>
              <h3 className="text-foreground mt-4 text-base font-semibold tracking-tight">
                {step.title}
              </h3>
              <p className="text-foreground-muted mt-2 text-sm leading-relaxed">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
