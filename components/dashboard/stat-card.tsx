"use client";

import { TrendDown, TrendUp, type Icon } from "@phosphor-icons/react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type StatCardProps = {
  icon: Icon;
  label: string;
  value: string;
  /** e.g. "+12.4%" — leading "-" renders as negative trend */
  trend?: string;
  trendLabel?: string;
  iconClassName?: string;
};

export function StatCard({
  icon: IconComponent,
  label,
  value,
  trend,
  trendLabel,
  iconClassName,
}: StatCardProps) {
  const negative = trend?.startsWith("-");

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-full bg-clad-accent-subtle text-clad-accent",
            iconClassName,
          )}
        >
          <IconComponent className="h-4 w-4" weight="duotone" />
        </div>
        {trend ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
              negative
                ? "bg-clad-error/10 text-clad-error"
                : "bg-clad-success/10 text-clad-success",
            )}
          >
            {negative ? (
              <TrendDown className="h-3 w-3" weight="bold" />
            ) : (
              <TrendUp className="h-3 w-3" weight="bold" />
            )}
            {trend}
          </span>
        ) : null}
      </div>
      <p className="mt-3 font-mono text-xs uppercase tracking-widest text-clad-ink-muted">
        {label}
      </p>
      <p className="mt-1 font-display text-2xl font-bold text-clad-ink">{value}</p>
      {trendLabel ? (
        <p className="mt-1 text-xs text-clad-ink-muted">{trendLabel}</p>
      ) : null}
    </Card>
  );
}
