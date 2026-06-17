import { Sparkle } from "@phosphor-icons/react";

export function PlanPopularBadge() {
  return (
    <div
      className="pointer-events-none absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2"
      aria-hidden
    >
      <div className="relative flex items-center">
        <span className="h-0 w-0 border-y-[9px] border-r-[5px] border-y-transparent border-r-clad-accent" />
        <span className="inline-flex items-center gap-1 bg-clad-accent px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white shadow-md">
          <Sparkle className="h-3 w-3" weight="fill" />
          Most popular
        </span>
        <span className="h-0 w-0 border-y-[9px] border-l-[5px] border-y-transparent border-l-clad-accent" />
      </div>
    </div>
  );
}
