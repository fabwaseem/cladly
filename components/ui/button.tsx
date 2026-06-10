import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clad-accent/40 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97] cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "rounded-full bg-gradient-to-br from-clad-accent to-clad-accent-mid text-white shadow-[0_4px_20px_var(--clad-accent-glow)] hover:-translate-y-px hover:shadow-[0_6px_28px_var(--clad-accent-glow)]",
        secondary:
          "rounded-full border border-clad-border-strong bg-clad-surface text-clad-ink shadow-[0_2px_0_var(--clad-shadow-layer)] hover:bg-clad-surface-2",
        ghost:
          "rounded-full text-clad-accent hover:bg-clad-accent-subtle",
        copper:
          "rounded-full bg-gradient-to-br from-clad-copper to-clad-copper-mid text-white shadow-[0_4px_16px_var(--clad-copper-glow)] hover:-translate-y-px",
      },
      size: {
        default: "h-11 px-6 text-sm",
        sm: "h-9 px-4 text-xs",
        lg: "h-12 px-8 text-base",
        icon: "h-10 w-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
