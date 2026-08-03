import { cn } from "@/lib/utils";

/** Orion wordmark — three-star glyph (the belt) plus the name. */
export function OrionMark({
  className,
  showName = true,
}: {
  className?: string;
  showName?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg
        viewBox="0 0 24 24"
        className="text-primary-strong size-5 shrink-0"
        fill="none"
        aria-hidden
      >
        <path
          d="M4 19 20 5"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          opacity="0.35"
        />
        <circle cx="7" cy="16" r="2" fill="currentColor" />
        <circle cx="12" cy="12" r="2.5" fill="currentColor" />
        <circle cx="17" cy="8" r="2" fill="currentColor" />
      </svg>
      {showName ? (
        <span className="text-foreground text-[15px] font-semibold tracking-tight">
          Orion
        </span>
      ) : null}
    </span>
  );
}
