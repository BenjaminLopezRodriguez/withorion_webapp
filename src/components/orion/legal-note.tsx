import { Info } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Orion coordinates operations; it does not grant legal authority. Continuity
 * rules control access inside Orion only — authority over an entity comes from
 * its operating agreement, corporate resolutions, or instruments drawn up with
 * counsel. Keep this visible wherever the UI could read as a legal grant.
 */
export function LegalNote({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "text-foreground-muted flex items-start gap-2 text-xs leading-relaxed",
        className,
      )}
    >
      <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
