import Link from "next/link";

import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
};

const sizes = { sm: 24, md: 28, lg: 36 };

export function Logo({ className, showWordmark = true, size = "md" }: LogoProps) {
  const dim = sizes[size];
  const textSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2.5 font-display font-extrabold tracking-tight text-clad-ink",
        className,
      )}
    >
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden
        className="shrink-0"
      >
        <defs>
          <linearGradient id="clad-logo-grad" x1="4" y1="4" x2="28" y2="28">
            <stop stopColor="var(--clad-accent)" />
            <stop offset="1" stopColor="var(--clad-copper)" />
          </linearGradient>
        </defs>
        <rect
          x="4"
          y="11"
          width="17"
          height="17"
          rx="4"
          fill="url(#clad-logo-grad)"
          opacity="0.22"
        />
        <rect x="11" y="4" width="17" height="17" rx="4" fill="url(#clad-logo-grad)" />
      </svg>
      {showWordmark && <span className={textSize}>Cladly</span>}
    </Link>
  );
}
