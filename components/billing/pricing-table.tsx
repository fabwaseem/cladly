"use client";

import { Check, CircleNotch, Sparkle } from "@phosphor-icons/react";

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
import { TIER_RANK, type PlanTier } from "@/lib/billing/tiers";
import { cn } from "@/lib/utils";

type PricingTableProps = {
  tier: PlanTier;
  billingEnabled: boolean;
  billingInterval: BillingInterval;
  yearlyBillingAvailable?: boolean;
  aiEnabled?: boolean;
  checkoutPlan?: PaidPlanId | null;
  upgradingPlan?: PaidPlanId | null;
  portalLoading?: boolean;
  isPending?: boolean;
  showTitle?: boolean;
  trialDays?: number;
  onContinueFree?: () => void;
  onIntervalChange: (interval: BillingInterval) => void;
  onSelectPlan: (plan: PaidPlanId) => void;
};

export function PricingTable({
  tier,
  billingEnabled,
  billingInterval,
  yearlyBillingAvailable = false,
  aiEnabled = true,
  checkoutPlan = null,
  upgradingPlan = null,
  portalLoading = false,
  isPending = false,
  showTitle = true,
  trialDays = 0,
  onContinueFree,
  onIntervalChange,
  onSelectPlan,
}: PricingTableProps) {
  function planActionLabel(planId: (typeof MARKETING_PLANS)[number]["id"]): string {
    if (planId === "free" && onContinueFree) return "Continue with free";
    if (planId === tier) return "Current plan";
    if (planId === "free") return "Free forever";
    if (tier === "free" && planId === "pro" && trialDays > 0) {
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
    if (planId !== "pro" || trialDays <= 0 || tier !== "free") return null;
    const plan = MARKETING_PLANS.find((p) => p.id === "pro");
    if (!plan) return null;
    const price =
      billingInterval === "yearly" && plan.priceYearly ? plan.priceYearly : plan.price;
    const period =
      billingInterval === "yearly" && plan.priceYearly
        ? "year"
        : plan.period.replace("per ", "");
    return `${trialDays}-day free trial, then ${price}/${period}`;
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
        {billingEnabled && yearlyBillingAvailable ? (
          <div className="flex items-center rounded-full border border-clad-border bg-clad-surface-2/80 p-1">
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
              Yearly · save ~20%
            </button>
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {MARKETING_PLANS.map((plan) => {
          const isCurrent = plan.id === tier;
          const trial = trialLabel(plan.id);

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

                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="font-display text-3xl font-bold text-clad-ink">
                    {billingInterval === "yearly" && plan.priceYearly
                      ? plan.priceYearly
                      : plan.price}
                  </span>
                  <span className="text-sm text-clad-ink-muted">
                    /{" "}
                    {billingInterval === "yearly" && plan.priceYearly
                      ? "year"
                      : plan.period.replace("per ", "")}
                  </span>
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
