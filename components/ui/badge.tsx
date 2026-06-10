import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wide",
  {
    variants: {
      variant: {
        live: "border border-clad-success/20 bg-clad-success/10 text-clad-success",
        pro: "border border-clad-accent/25 bg-clad-accent-subtle text-clad-accent",
        draft: "bg-clad-warning/10 text-clad-warning",
        neutral:
          "border border-clad-border bg-clad-surface-2 font-mono text-clad-ink-muted normal-case tracking-normal",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

function Badge({ className, variant, dot, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot && (
        <span className="h-1.5 w-1.5 rounded-full bg-current shadow-[0_0_8px_currentColor]" />
      )}
      {children}
    </span>
  );
}

export { Badge, badgeVariants };
