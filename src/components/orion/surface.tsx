import { cn } from "@/lib/utils";

type SurfaceLevel = "workspace" | "surface" | "inset";

const levelClasses: Record<SurfaceLevel, string> = {
  /** The one dominant surface on a page. Largest radius, softest lift. */
  workspace: "bg-surface rounded-workspace shadow-sm",
  /** A standard working surface. */
  surface: "bg-surface rounded-surface shadow-xs",
  /** A grouping area one step down in contrast — the alternative to a second
      bordered card. Never carries a shadow: it recedes, it does not float. */
  inset: "bg-surface-muted rounded-inset",
};

const padClasses = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
} as const;

/** Generic HTML attributes: `as` can render any of several element types, so
    the props cannot be tied to one element's ref/attribute shape. */
interface SurfaceProps extends React.HTMLAttributes<HTMLElement> {
  level?: SurfaceLevel;
  pad?: keyof typeof padClasses;
  /** Render as a semantic element instead of a div. */
  as?: "div" | "section" | "article" | "aside" | "li" | "ul" | "ol";
}

/**
 * Orion's three-layer surface model (ruleset §"Surface hierarchy").
 *
 *   canvas  →  surface  →  inset
 *
 * Grouping comes from these background steps and from spacing, not from
 * stacking outlined rectangles. Borders are reserved for inputs, selected
 * states, permission boundaries, tables, warnings and destructive actions.
 *
 * Rule of thumb: one `workspace` per page at most, `surface` for sections that
 * genuinely own a task, `inset` for everything that would otherwise have become
 * a card inside a card (§34).
 */
export function Surface({
  level = "surface",
  pad = "md",
  as: Component = "div",
  className,
  ...props
}: SurfaceProps) {
  return (
    <Component
      data-surface={level}
      className={cn(levelClasses[level], padClasses[pad], className)}
      {...props}
    />
  );
}
