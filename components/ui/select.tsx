import { CaretDown } from "@phosphor-icons/react";
import * as React from "react";

import { cn } from "@/lib/utils";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div className="relative">
        <select
          ref={ref}
          className={cn(
            "flex h-12 w-full cursor-pointer appearance-none rounded-clad-md border border-clad-border-strong bg-clad-surface px-4 pr-10 text-sm text-clad-ink transition-colors focus-visible:border-clad-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-clad-accent/15 disabled:cursor-not-allowed disabled:opacity-50",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <CaretDown
          className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-clad-ink-muted"
          weight="bold"
          aria-hidden
        />
      </div>
    );
  },
);
Select.displayName = "Select";

export { Select };
