"use client";

import { CircleNotch } from "@phosphor-icons/react";

import { PlanFeatureList } from "@/components/billing/plan-feature-list";
import { PlanPopularBadge } from "@/components/billing/plan-popular-badge";
import { PricingIntervalToggle } from "@/components/billing/pricing-interval-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { PaidPlanId } from "@/lib/billing/plans";
import {
  MARKETING_PLANS,
  planDisplayName,
  type BillingInterval,
} from "@/lib/billing/plans";
import { planPriceForInterval } from "@/lib/billing/pricing-display";
import { TIER_RANK, type PlanTier } from "@/lib/billing/tiers";
import { cn } from "@/lib/utils";

type PricingTableProps = {
  tier: PlanTier;
  billingEnabled: boolean;
  billingInterval: BillingInterval;
  aiEnabled?: boolean;
  checkoutPlan?: PaidPlanId | null;
  upgradingPlan?: PaidPlanId | null;
  portalLoading?: boolean;
  isPending?: boolean;
  showTitle?: boolean;
  onContinueFree?: () => void;
  onIntervalChange: (interval: BillingInterval) => void;
  onSelectPlan: (plan: PaidPlanId) => void;
};

export function PricingTable({
  tier,
  billingEnabled,
  billingInterval,
  aiEnabled = true,
  checkoutPlan = null,
  upgradingPlan = null,
  portalLoading = false,
  isPending = false,
  showTitle = true,
  onContinueFree,
  onIntervalChange,
  onSelectPlan,
}: PricingTableProps) {
  function planActionLabel(
    planId: (typeof MARKETING_PLANS)[number]["id"],
  ): string {
    if (planId === "free" && onContinueFree) return "Continue with free";
    if (planId === tier) return "Current plan";
    if (planId === "free") return "Free forever";
    if (tier === "free") return `Get ${planDisplayName(planId)}`;
    const target = planId as PlanTier;
    if (TIER_RANK[target] < TIER_RANK[tier]) {
      return `Downgrade to ${planDisplayName(planId)}`;
    }
    return `Upgrade to ${planDisplayName(planId)}`;
  }

  return (
    <div>
      <div
        className={cn(
          "mb-4 flex flex-wrap items-center gap-3",
          showTitle ? "justify-between" : "justify-end",
        )}
      >
        {showTitle ? (
          <h2 className="font-display text-lg font-bold tracking-tight text-clad-ink">
            Plans
          </h2>
        ) : null}
        <PricingIntervalToggle
          billingInterval={billingInterval}
          onIntervalChange={onIntervalChange}
        />
      </div>

      <div className="grid gap-3 pt-3 md:grid-cols-3">
        {MARKETING_PLANS.map((plan) => {
          const isOnboardingFree =
            plan.id === "free" && Boolean(onContinueFree);
          const isCurrent = plan.id === tier && !isOnboardingFree;
          const { amount, period, yearlyDiscount } = planPriceForInterval(
            plan.price,
            plan.priceYearly,
            billingInterval,
          );

          return (
            <Card
              key={plan.id}
              className={cn(
                "relative flex flex-col overflow-visible p-0",
                plan.highlighted && "ring-2 ring-clad-accent/35",
              )}
            >
              {plan.highlighted ? <PlanPopularBadge /> : null}

              <div className="flex flex-1 flex-col overflow-hidden rounded-[inherit] p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-clad-ink">
                    {plan.name}
                  </h3>
                  {isCurrent ? (
                    <Badge variant="neutral" className="text-[10px]">
                      Current
                    </Badge>
                  ) : null}
                </div>

                <div className="mt-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                  <span className="font-display text-2xl font-bold tracking-tight text-clad-ink">
                    {plan.id === "free" ? plan.price : amount}
                  </span>
                  <span className="text-xs text-clad-ink-muted">
                    /{" "}
                    {plan.id === "free"
                      ? plan.period.replace("per ", "")
                      : period}
                  </span>
                  {plan.id !== "free" &&
                  billingInterval === "yearly" &&
                  yearlyDiscount ? (
                    <Badge
                      variant="pro"
                      className="ml-0.5 text-[10px] normal-case tracking-normal"
                    >
                      Save {yearlyDiscount}%
                    </Badge>
                  ) : null}
                </div>

                <p className="mt-1.5 text-xs leading-snug text-clad-ink-muted">
                  {plan.description}
                </p>

                <div className="mt-3 flex-1 border-t border-clad-border/80 pt-3">
                  <PlanFeatureList
                    tier={plan.id}
                    aiEnabled={aiEnabled}
                    billingInterval={billingInterval}
                    compact
                  />
                </div>

                <Button
                  variant={plan.highlighted ? "primary" : "secondary"}
                  size="sm"
                  className="mt-4 w-full"
                  disabled={
                    isCurrent ||
                    (!billingEnabled && plan.id !== "free") ||
                    (plan.id === "free" && !onContinueFree) ||
                    checkoutPlan !== null ||
                    upgradingPlan !== null ||
                    portalLoading ||
                    isPending
                  }
                  onClick={() => {
                    if (plan.id === "free" && onContinueFree) {
                      onContinueFree();
                      return;
                    }
                    if (plan.id === "pro" || plan.id === "business") {
                      onSelectPlan(plan.id);
                    }
                  }}
                >
                  {checkoutPlan === plan.id || upgradingPlan === plan.id ? (
                    <CircleNotch className="h-4 w-4 animate-spin" />
                  ) : (
                    planActionLabel(plan.id)
                  )}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
