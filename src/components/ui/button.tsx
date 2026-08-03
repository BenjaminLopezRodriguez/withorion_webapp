import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

/**
 * Orion control scale. `default` is the 44px interactive floor (ruleset §1/§56,
 * measured on Ramp's nav and Uber's inputs). `lg` (52px) is reserved for the one
 * dominant action on a page. `sm` (36px) is only legitimate for controls that
 * already sit inside a 44px row.
 *
 * `secondary` is the muted-surface variant with no outline — it carries lower
 * visual weight than `outline` and is the default partner to a filled primary.
 */
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-control text-sm font-medium whitespace-nowrap transition-orion transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-xs hover:bg-primary-hover",
        destructive:
          "bg-destructive text-white shadow-xs hover:brightness-95 focus-visible:ring-destructive/30",
        outline:
          "border border-border-strong bg-surface hover:bg-surface-muted",
        secondary: "bg-surface-muted text-foreground hover:bg-surface-strong",
        ghost: "hover:bg-surface-muted",
        link: "text-primary-strong underline-offset-4 hover:underline",
      },
      size: {
        default: "h-control-md px-5 has-[>svg]:px-4",
        xs: "h-7 gap-1 rounded-compact px-2.5 text-xs has-[>svg]:px-2 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-control-sm gap-1.5 rounded-compact px-3.5 has-[>svg]:px-3",
        lg: "h-control-lg px-7 text-base has-[>svg]:px-6",
        icon: "size-control-md",
        "icon-xs":
          "size-7 rounded-compact [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-control-sm rounded-compact",
        "icon-lg": "size-control-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
