"use client";

import { TrendDown, TrendUp } from "@phosphor-icons/react";

import type { AdminKpi } from "@/lib/admin/types";
import { cn } from "@/lib/utils";

type AdminKpiItemProps = {
  label: string;
  kpi: AdminKpi;
  hint?: string;
  className?: string;
  valueClassName?: string;
};

function formatValue(value: AdminKpi["value"]): string {
  return typeof value === "number" ? value.toLocaleString() : value;
}

function TrendBadge({ change }: { change: AdminKpi["change"] }) {
  if (change === null) return null;

  const negative = change < 0;
  const label = `${change >= 0 ? "+" : ""}${change}%`;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
        negative ? "bg-clad-error/10 text-clad-error" : "bg-clad-success/10 text-clad-success",
      )}
    >
      {negative ? (
        <TrendDown className="size-2.5" weight="bold" />
      ) : (
        <TrendUp className="size-2.5" weight="bold" />
      )}
      {label}
    </span>
  );
}

export function AdminKpiItem({
  label,
  kpi,
  hint,
  className,
  valueClassName,
}: AdminKpiItemProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="truncate text-xs font-medium text-clad-ink-muted">{label}</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-2">
        <p
          className={cn(
            "font-display text-2xl font-bold tracking-tight text-clad-ink",
            valueClassName,
          )}
        >
          {formatValue(kpi.value)}
        </p>
        <TrendBadge change={kpi.change} />
      </div>
      {hint ? <p className="mt-1 text-[11px] leading-snug text-clad-ink-muted">{hint}</p> : null}
    </div>
  );
}

type AdminKpiPanelProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
};

export function AdminKpiPanel({ title, description, children, className }: AdminKpiPanelProps) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-clad-lg border border-clad-border-strong bg-clad-surface shadow-[0_1px_3px_var(--clad-shadow-layer)]",
        className,
      )}
    >
      <div className="border-b border-clad-border bg-clad-surface-2/40 px-5 py-4">
        <h2 className="font-display text-base font-bold text-clad-ink">{title}</h2>
        {description ? (
          <p className="mt-0.5 text-xs text-clad-ink-muted">{description}</p>
        ) : null}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

type AdminHeroMetricsProps = {
  items: {
    label: string;
    kpi: AdminKpi;
    hint?: string;
  }[];
};

export function AdminHeroMetrics({ items }: AdminHeroMetricsProps) {
  return (
    <div className="relative overflow-hidden rounded-clad-lg border border-clad-border-strong bg-clad-surface shadow-[0_8px_32px_var(--clad-shadow-layer)]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(91,79,232,0.08),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(196,134,74,0.06),transparent_50%)]"
      />
      <div className="relative grid grid-cols-2 gap-6 p-6 xl:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="min-w-0 xl:border-l xl:border-clad-border xl:pl-6 xl:[&:nth-child(4n+1)]:border-l-0 xl:[&:nth-child(4n+1)]:pl-0">
            <AdminKpiItem
              label={item.label}
              kpi={item.kpi}
              hint={item.hint}
              valueClassName="text-3xl sm:text-4xl"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
