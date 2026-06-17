"use client";

import type { BillingInterval } from "@/lib/billing/plans";
import { maxYearlyDiscountPercent } from "@/lib/billing/pricing-display";
import { cn } from "@/lib/utils";

type PricingIntervalToggleProps = {
  billingInterval: BillingInterval;
  onIntervalChange: (interval: BillingInterval) => void;
  className?: string;
};

export function PricingIntervalToggle({
  billingInterval,
  onIntervalChange,
  className,
}: PricingIntervalToggleProps) {
  const yearlyDiscount = maxYearlyDiscountPercent();

  return (
    <div
      className={cn(
        "flex items-center rounded-full border border-clad-border bg-clad-surface-2/80 p-1",
        className,
      )}
    >
      <button
        type="button"
        className={cn(
          "rounded-full px-3 py-1 text-xs font-medium transition-colors",
          billingInterval === "monthly"
            ? "bg-clad-surface text-clad-ink shadow-sm"
            : "text-clad-ink-muted",
        )}
        onClick={() => onIntervalChange("monthly")}
      >
        Monthly
      </button>
      <button
        type="button"
        className={cn(
          "rounded-full px-3 py-1 text-xs font-medium transition-colors",
          billingInterval === "yearly"
            ? "bg-clad-surface text-clad-ink shadow-sm"
            : "text-clad-ink-muted",
        )}
        onClick={() => onIntervalChange("yearly")}
      >
        Yearly
        {yearlyDiscount ? (
          <span className="ml-1 text-clad-accent">· save {yearlyDiscount}%</span>
        ) : null}
      </button>
    </div>
  );
}
