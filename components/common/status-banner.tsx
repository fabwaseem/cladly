import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type StatusBannerProps = {
  icon: ReactNode;
  message: ReactNode;
  action?: ReactNode;
  className?: string;
  sticky?: boolean;
};

export function StatusBanner({
  icon,
  message,
  action,
  className,
  sticky = false,
}: StatusBannerProps) {
  return (
    <div
      role="status"
      className={cn(
        "border-b border-amber-500/30 bg-amber-500/10 px-4 py-2.5 sm:px-6",
        sticky && "sticky top-0 z-50",
        className,
      )}
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2 text-sm text-clad-ink">
          {icon}
          <span className="min-w-0">{message}</span>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </div>
  );
}

export const statusBannerActionClassName =
  "border-amber-500/30 bg-clad-surface hover:bg-amber-500/10";
