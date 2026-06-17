"use client";

import { Check, X } from "@phosphor-icons/react";

import {
  getCompactPlanFeatures,
  getPlanMarketingFeatures,
} from "@/lib/billing/plan-marketing-features";
import type { BillingInterval } from "@/lib/billing/plans";
import type { PlanTier } from "@/lib/billing/tiers";
import { cn } from "@/lib/utils";

type PlanFeatureListProps = {
  tier: PlanTier;
  aiEnabled?: boolean;
  /** Landing cards use larger icons and accent checks on highlighted tier. */
  variant?: "table" | "landing";
  /** Included-only flat list — shorter pricing cards. */
  compact?: boolean;
  billingInterval?: BillingInterval;
  highlighted?: boolean;
};

export function PlanFeatureList({
  tier,
  aiEnabled = true,
  variant = "table",
  compact = false,
  billingInterval = "monthly",
  highlighted = false,
}: PlanFeatureListProps) {
  if (compact) {
    const features = getCompactPlanFeatures(tier, aiEnabled, billingInterval);
    const isLanding = variant === "landing";

    return (
      <ul className={cn(isLanding ? "space-y-2" : "space-y-1.5")}>
        {features.map((label) => (
          <li
            key={label}
            className={cn(
              "flex items-start gap-2 text-clad-ink",
              isLanding ? "text-sm" : "text-xs leading-snug",
            )}
          >
            <Check
              className={cn(
                "mt-0.5 shrink-0",
                isLanding ? "h-4 w-4" : "h-3.5 w-3.5",
                variant === "landing" && highlighted
                  ? "text-clad-accent"
                  : "text-clad-success",
              )}
              weight="bold"
            />
            <span>{label}</span>
          </li>
        ))}
      </ul>
    );
  }

  const sections = getPlanMarketingFeatures(tier, aiEnabled);
  const iconSize = variant === "landing" ? "h-5 w-5" : "h-4 w-4";

  return (
    <div className={cn(variant === "landing" ? "space-y-6" : "space-y-5")}>
      {sections.map((section) => (
        <div key={section.title}>
          <p
            className={cn(
              "font-medium uppercase tracking-wide text-clad-ink-muted",
              variant === "landing" ? "mb-3 text-xs" : "mb-2.5 text-[11px]",
            )}
          >
            {section.title}
          </p>
          <ul
            className={cn(variant === "landing" ? "space-y-3" : "space-y-2.5")}
          >
            {section.items.map((feature) => (
              <li
                key={feature.id}
                className={cn(
                  "flex items-start gap-2 text-sm",
                  feature.included ? "text-clad-ink" : "text-clad-ink-muted",
                )}
              >
                {feature.included ? (
                  <Check
                    className={cn(
                      iconSize,
                      "mt-0.5 shrink-0",
                      variant === "landing" && highlighted
                        ? "text-clad-accent"
                        : "text-clad-success",
                    )}
                    weight="bold"
                  />
                ) : (
                  <X
                    className={cn(
                      iconSize,
                      "mt-0.5 shrink-0 text-clad-ink-muted/70",
                    )}
                    weight="bold"
                  />
                )}
                <span>{feature.label}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
