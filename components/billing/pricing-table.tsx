"use client";

import { Check, CircleNotch, Sparkle } from "@phosphor-icons/react";

import { PricingIntervalToggle } from "@/components/billing/pricing-interval-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { PaidPlanId } from "@/lib/billing/plans";
import {
  MARKETING_PLANS,
  planDisplayName,
  planFeaturesForDisplay,
  type BillingInterval,
} from "@/lib/billing/plans";
import {
  formatTrialLabel,
  planPriceForInterval,
} from "@/lib/billing/pricing-display";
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
  trialDays?: number;
  trialEligible?: boolean;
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
  trialDays = 0,
  trialEligible = false,
  onContinueFree,
  onIntervalChange,
  onSelectPlan,
}: PricingTableProps) {
  const showTrial = trialEligible && trialDays > 0 && tier === "free";

  function planActionLabel(planId: (typeof MARKETING_PLANS)[number]["id"]): string {
    if (planId === "free" && onContinueFree) return "Continue with free";
    if (planId === tier) return "Current plan";
    if (planId === "free") return "Free forever";
    if (showTrial && planId === "pro") {
      return `Start ${trialDays}-day free trial`;
    }
    if (tier === "free") return `Get ${planDisplayName(planId)}`;
    const target = planId as PlanTier;
    if (TIER_RANK[target] < TIER_RANK[tier]) {
      return `Downgrade to ${planDisplayName(planId)}`;
    }
    return `Upgrade to ${planDisplayName(planId)}`;
  }

  function trialLabel(planId: (typeof MARKETING_PLANS)[number]["id"]): string | null {
    if (!showTrial || planId !== "pro") return null;

    const plan = MARKETING_PLANS.find((p) => p.id === "pro");
    if (!plan) return null;

    const { amount, period } = planPriceForInterval(
      plan.price,
      plan.priceYearly,
      billingInterval,
    );

    return formatTrialLabel({ trialDays, price: amount, period });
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

      <div className="grid gap-4 md:grid-cols-3">
        {MARKETING_PLANS.map((plan) => {
          const isCurrent = plan.id === tier;
          const trial = trialLabel(plan.id);
          const { amount, period, yearlyDiscount } = planPriceForInterval(
            plan.price,
            plan.priceYearly,
            billingInterval,
          );

          return (
            <Card
              key={plan.id}
              className={cn(
                "relative flex flex-col overflow-hidden p-0",
                plan.highlighted && "ring-2 ring-clad-accent/35",
              )}
            >
              {plan.highlighted ? (
                <div className="flex items-center justify-center gap-1.5 border-b border-clad-accent/20 bg-clad-accent py-2 text-xs font-semibold tracking-wide text-white">
                  <Sparkle className="h-3.5 w-3.5" weight="fill" />
                  Most popular
                </div>
              ) : null}

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-bold text-clad-ink">
                    {plan.name}
                  </h3>
                  {isCurrent ? <Badge variant="neutral">Current</Badge> : null}
                </div>

                <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="font-display text-3xl font-bold text-clad-ink">
                    {plan.id === "free" ? plan.price : amount}
                  </span>
                  <span className="text-sm text-clad-ink-muted">
                    / {plan.id === "free" ? plan.period.replace("per ", "") : period}
                  </span>
                  {plan.id !== "free" &&
                  billingInterval === "yearly" &&
                  yearlyDiscount ? (
                    <Badge variant="pro" className="ml-0.5 normal-case tracking-normal">
                      Save {yearlyDiscount}%
                    </Badge>
                  ) : null}
                </div>

                {trial ? (
                  <p className="mt-2 text-sm font-medium text-clad-accent">{trial}</p>
                ) : (
                  <p className="mt-2 text-sm text-clad-ink-muted">{plan.description}</p>
                )}

                <ul className="mt-5 flex-1 space-y-2.5">
                  {planFeaturesForDisplay(plan.features, aiEnabled).map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-sm text-clad-ink"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-clad-success"
                        weight="bold"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Button
                  variant={plan.highlighted ? "primary" : "secondary"}
                  size="sm"
                  className="mt-6 w-full"
                  disabled={
                    isCurrent ||
                    !billingEnabled ||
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
