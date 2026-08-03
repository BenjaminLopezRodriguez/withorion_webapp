import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  title: string;
  description?: string;
  /** Right-aligned controls: buttons, filters, links. */
  action?: React.ReactNode;
  /** Heading level — pick the one that fits the document outline. */
  as?: "h1" | "h2" | "h3";
  className?: string;
}

/**
 * Typography establishes hierarchy before boxes and borders do.
 *
 * Page titles (`h1`) use the editorial scale: large, weight ~440, negative
 * tracking. This is the strongest finding of the reference study — Ramp sets
 * 64px at weight 400 and Scale sets 116px at weight 400, both with ~-0.01em.
 * Heavy headings are the single most reliable tell of an admin template.
 *
 * Section titles stay at 18px/600 because below ~22px size alone cannot carry
 * rank and weight has to do the work.
 */
export function SectionHeader({
  title,
  description,
  action,
  as: Heading = "h2",
  className,
}: SectionHeaderProps) {
  const isPageTitle = Heading === "h1";

  return (
    <div
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className={isPageTitle ? "space-y-2" : "space-y-1"}>
        <Heading
          className={cn(
            "text-foreground",
            isPageTitle ? "text-title-xl" : "text-lg font-semibold",
          )}
        >
          {title}
        </Heading>
        {description ? (
          <p
            className={cn(
              "text-foreground-muted max-w-prose",
              isPageTitle ? "text-base" : "text-sm",
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {action ? (
        <div className="flex shrink-0 flex-wrap gap-2">{action}</div>
      ) : null}
    </div>
  );
}
