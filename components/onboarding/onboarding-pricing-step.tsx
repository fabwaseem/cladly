"use client";

import { Check, CircleNotch, Sparkle } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { PaidPlanId } from "@/lib/api/billing-client";
import { MARKETING_PLANS, planFeaturesForDisplay } from "@/lib/billing/plans";
import { usePlan } from "@/lib/hooks/use-plan";
import { cn } from "@/lib/utils";

type OnboardingPricingStepProps = {
  trialDays: number;
  checkoutPlan: PaidPlanId | null;
  onSelectPlan: (plan: PaidPlanId) => void;
  onContinueFree: () => void;
};

export function OnboardingPricingStep({
  trialDays,
  checkoutPlan,
  onSelectPlan,
  onContinueFree,
}: OnboardingPricingStepProps) {
  const { aiEnabled } = usePlan();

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

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {MARKETING_PLANS.map((plan) => {
          const isFree = plan.id === "free";
          const isPro = plan.id === "pro";
          const trialLabel =
            isPro && trialDays > 0
              ? `${trialDays}-day free trial, then ${plan.price}/${plan.period.replace("per ", "")}`
              : null;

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

              <div className="flex flex-1 flex-col p-5">
                <h2 className="font-display text-lg font-bold text-clad-ink">
                  {plan.name}
                </h2>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="font-display text-2xl font-bold text-clad-ink">
                    {plan.price}
                  </span>
                  <span className="text-xs text-clad-ink-muted">/ {plan.period}</span>
                </div>
                {trialLabel ? (
                  <p className="mt-2 text-xs font-medium leading-snug text-clad-accent">
                    {trialLabel}
                  </p>
                ) : (
                  <p className="mt-2 text-xs text-clad-ink-muted">{plan.description}</p>
                )}

                <ul className="mt-4 flex-1 space-y-2">
                  {planFeaturesForDisplay(plan.features, aiEnabled)
                    .slice(0, 4)
                    .map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2 text-xs text-clad-ink-muted"
                      >
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clad-success"
                          weight="bold"
                        />
                        {feature}
                      </li>
                    ))}
                </ul>

                <Button
                  variant={plan.highlighted ? "primary" : "secondary"}
                  size="sm"
                  className="mt-5 w-full"
                  disabled={checkoutPlan !== null}
                  onClick={() => {
                    if (isFree) {
                      onContinueFree();
                      return;
                    }
                    if (plan.id === "pro" || plan.id === "business") {
                      onSelectPlan(plan.id);
                    }
                  }}
                >
                  {checkoutPlan === plan.id ? (
                    <CircleNotch className="h-4 w-4 animate-spin" />
                  ) : isFree ? (
                    "Continue with free"
                  ) : isPro && trialDays > 0 ? (
                    `Start ${trialDays}-day free trial`
                  ) : (
                    plan.cta ?? `Get ${plan.name}`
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
