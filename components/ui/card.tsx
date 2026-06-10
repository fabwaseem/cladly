import * as React from "react";

import { cn } from "@/lib/utils";

function Card({
  className,
  layered = false,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { layered?: boolean }) {
  return (
    <div
      className={cn(
        "relative rounded-clad-lg border border-clad-border bg-clad-surface p-6 transition-all duration-250",
        layered &&
          "before:absolute before:-inset-1.5 before:-z-10 before:rounded-clad-lg before:border before:border-clad-border before:bg-clad-surface-2 before:opacity-60 after:absolute after:-inset-3 after:-z-20 after:rounded-clad-lg after:border after:border-clad-border after:bg-clad-surface-2 after:opacity-30 hover:-translate-y-1",
        !layered && "shadow-[0_1px_3px_var(--clad-shadow-layer)] hover:shadow-[0_8px_24px_var(--clad-shadow-layer)]",
        className,
      )}
      {...props}
    />
  );
}

function CardTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        "font-display text-lg font-bold tracking-tight text-clad-ink",
        className,
      )}
      {...props}
    />
  );
}

function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("mt-2 text-sm leading-relaxed text-clad-ink-muted", className)}
      {...props}
    />
  );
}

export { Card, CardTitle, CardDescription };
