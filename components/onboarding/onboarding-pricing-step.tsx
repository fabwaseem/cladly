"use client";

import { PricingTable } from "@/components/billing/pricing-table";
import type { PaidPlanId } from "@/lib/api/billing-client";
import type { BillingInterval } from "@/lib/billing/plans";
import { usePlan } from "@/lib/hooks/use-plan";

type OnboardingPricingStepProps = {
  trialDays: number;
  billingInterval: BillingInterval;
  checkoutPlan: PaidPlanId | null;
  onIntervalChange: (interval: BillingInterval) => void;
  onSelectPlan: (plan: PaidPlanId) => void;
  onContinueFree: () => void;
};

export function OnboardingPricingStep({
  trialDays,
  billingInterval,
  checkoutPlan,
  onIntervalChange,
  onSelectPlan,
  onContinueFree,
}: OnboardingPricingStepProps) {
  const { aiEnabled, status } = usePlan();

  return (
    <div>
      <h1 className="font-display text-2xl font-bold tracking-tight text-clad-ink">
        Unlock more as you grow
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-clad-ink-muted">
        Your page is live. Upgrade for{" "}
        {aiEnabled ? "AI tools, advanced analytics, and audience" : "advanced analytics and audience"}{" "}
        features — or stay on Launch and upgrade anytime.
      </p>

      <div className="mt-6">
        <PricingTable
          tier="free"
          billingEnabled
          billingInterval={billingInterval}
          yearlyBillingAvailable={status?.yearlyBillingAvailable}
          aiEnabled={aiEnabled}
          checkoutPlan={checkoutPlan}
          showTitle={false}
          trialDays={trialDays}
          onContinueFree={onContinueFree}
          onIntervalChange={onIntervalChange}
          onSelectPlan={onSelectPlan}
        />
      </div>
    </div>
  );
}
