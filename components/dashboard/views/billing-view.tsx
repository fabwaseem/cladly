"use client";

import {
  WarningCircle,
  Check,
  CircleNotch,
  CreditCard,
  Crown,
  Gift,
  Sparkle,
} from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { startCheckout, openBillingPortal, confirmCheckout, syncBilling, upgradePlan, reactivateSubscription } from "@/lib/api/billing-client";
import type { BillingInterval } from "@/lib/billing/plans";
import type { PaidPlanId } from "@/lib/api/billing-client";
import { MARKETING_PLANS, planDisplayName, planFeaturesForDisplay } from "@/lib/billing/plans";
import { TIER_RANK, type PlanTier } from "@/lib/billing/tiers";
import { PLAN_QUERY_KEY, usePlan } from "@/lib/hooks/use-plan";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

function BetaOverlay() {
  return (
    <div
      className={cn(
        "z-30 flex justify-center bg-clad-surface/75 backdrop-blur-[6px]",
        "fixed inset-x-0 top-16 bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] items-start overflow-y-auto px-4 pt-5 pb-6",
        "md:absolute md:inset-0 md:bottom-0 md:z-10 md:items-center md:overflow-visible md:rounded-clad-lg md:p-6",
      )}
    >
      <div className="w-full max-w-md rounded-clad-xl border border-clad-border-strong bg-clad-surface p-6 text-center shadow-[0_24px_80px_var(--clad-shadow-layer)] md:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-clad-accent-subtle text-clad-accent">
          <Gift className="h-7 w-7" weight="duotone" />
        </div>
        <Badge variant="pro" className="mt-5">
          <Sparkle className="h-3 w-3" weight="fill" />
          Beta
        </Badge>
        <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-clad-ink">
          Everything is free
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-clad-ink-muted">
          Cladly is in beta — all features are included at no cost. Paid plans
          will activate when billing launches.
        </p>
      </div>
    </div>
  );
}

export function BillingView({
  billingEnabledFromServer,
}: {
  billingEnabledFromServer: boolean;
}) {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { status, tier, billingEnabled: billingEnabledFromApi, aiEnabled, isPending } = usePlan();
  const billingEnabled = billingEnabledFromApi ?? billingEnabledFromServer;
  const [checkoutPlan, setCheckoutPlan] = useState<PaidPlanId | null>(null);
  const [upgradingPlan, setUpgradingPlan] = useState<PaidPlanId | null>(null);
  const [billingInterval, setBillingInterval] = useState<BillingInterval>("monthly");
  const [portalLoading, setPortalLoading] = useState(false);
  const [reactivating, setReactivating] = useState(false);

  useEffect(() => {
    const checkout = searchParams.get("checkout");
    const sessionId = searchParams.get("session_id");
    const portal = searchParams.get("portal");

    if (checkout === "success") {
      void (async () => {
        if (sessionId) {
          try {
            await confirmCheckout(sessionId);
          } catch {
            // Webhook may have already synced; still refresh plan state below.
          }
        }
        toast.success("Subscription updated");
        void queryClient.invalidateQueries({ queryKey: PLAN_QUERY_KEY });
      })();
      return;
    }

    if (portal === "return" && billingEnabled) {
      void (async () => {
        try {
          await syncBilling();
        } catch {
          // Ignore — status query may still reflect Stripe via webhooks.
        }
        void queryClient.invalidateQueries({ queryKey: PLAN_QUERY_KEY });
      })();
    }
  }, [searchParams, queryClient, billingEnabled]);

  async function handlePortal() {
    setPortalLoading(true);
    try {
      const { url } = await openBillingPortal();
      window.location.href = url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not open billing portal");
      setPortalLoading(false);
    }
  }

  async function handleCheckout(plan: PaidPlanId) {
    setCheckoutPlan(plan);
    try {
      const { url } = await startCheckout(plan, billingInterval);
      window.location.href = url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed");
      setCheckoutPlan(null);
    }
  }

  async function handleUpgrade(plan: PaidPlanId) {
    setUpgradingPlan(plan);
    try {
      const result = await upgradePlan(plan);
      if (result.changed) {
        const verb =
          TIER_RANK[plan] > TIER_RANK[tier] ? "Upgraded" : "Downgraded";
        toast.success(`${verb} to ${planDisplayName(plan)}`);
      }
      void queryClient.invalidateQueries({ queryKey: PLAN_QUERY_KEY });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not change plan");
    } finally {
      setUpgradingPlan(null);
    }
  }

  async function handleReactivate() {
    setReactivating(true);
    try {
      await reactivateSubscription();
      toast.success("Subscription renewed — your plan will continue");
      void queryClient.invalidateQueries({ queryKey: PLAN_QUERY_KEY });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not renew subscription");
    } finally {
      setReactivating(false);
    }
  }

  /** Free → Checkout. Pro ↔ Business → subscription update API. */
  async function handlePlanSelect(plan: PaidPlanId) {
    if (tier === "free") {
      await handleCheckout(plan);
      return;
    }
    if (plan === tier) {
      return;
    }
    await handleUpgrade(plan);
  }

  function planActionLabel(planId: (typeof MARKETING_PLANS)[number]["id"]): string {
    if (planId === tier) return "Current plan";
    if (planId === "free") return "Free forever";
    if (tier === "free") return `Get ${planDisplayName(planId)}`;
    const target = planId as PlanTier;
    if (TIER_RANK[target] < TIER_RANK[tier]) {
      return `Downgrade to ${planDisplayName(planId)}`;
    }
    return `Upgrade to ${planDisplayName(planId)}`;
  }

  const usageItems = [
    {
      label: "Pages",
      used: status?.usage.pages ?? 0,
      limit: status?.limits.maxTotalPages ?? 5,
    },
    {
      label: "Links",
      used: status?.usage.links ?? 0,
      limit: null as number | null,
    },
    {
      label: "AI credits",
      used: status?.usage.aiCreditsUsed ?? 0,
      limit: status?.usage.aiCreditsAllowance ?? 0,
    },
  ];

  const currentPlanName = planDisplayName(tier);
  const showBetaOverlay = !billingEnabled;
  const cancelAtPeriodEnd = status?.subscription?.cancelAtPeriodEnd ?? false;
  const periodEndDate = status?.subscription?.currentPeriodEnd
    ? new Date(status.subscription.currentPeriodEnd)
    : null;
  const periodEndLabel = periodEndDate?.toLocaleDateString(undefined, {
    dateStyle: "long",
  });

  return (
    <div className="relative space-y-6">
      {showBetaOverlay ? <BetaOverlay /> : null}

      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-clad-ink sm:text-4xl">
          Billing
        </h1>
        <p className="mt-1 text-sm text-clad-ink-muted">
          Manage your plan, payment method, and usage.
        </p>
      </div>

      {billingEnabled && cancelAtPeriodEnd && periodEndLabel ? (
        <Card className="border-clad-warning/25 bg-clad-warning/5 p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-clad-warning/15 text-clad-warning">
                <WarningCircle className="h-5 w-5" weight="duotone" />
              </div>
              <div>
                <p className="font-medium text-clad-ink">Your plan is scheduled to cancel</p>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-clad-ink-muted">
                  Your {currentPlanName} plan ends on {periodEndLabel}. After that date
                  you&apos;ll lose access to paid features unless you resubscribe.
                </p>
              </div>
            </div>
            <Button
              size="sm"
              disabled={reactivating || portalLoading}
              onClick={() => void handleReactivate()}
            >
              {reactivating ? (
                <CircleNotch className="h-4 w-4 animate-spin" />
              ) : (
                "Keep subscription"
              )}
            </Button>
          </div>
        </Card>
      ) : null}

      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-clad-accent-subtle text-clad-accent">
              <Crown className="h-5 w-5" weight="duotone" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>{currentPlanName} plan</CardTitle>
                <Badge variant="neutral">Current</Badge>
              </div>
              <CardDescription>
                {cancelAtPeriodEnd && periodEndLabel
                  ? `Cancels on ${periodEndLabel} — resubscribe below to keep access.`
                  : tier === "free"
                    ? aiEnabled
                      ? "Upgrade to unlock advanced analytics, AI, and email collection."
                      : "Upgrade to unlock advanced analytics and email collection."
                    : "Thank you for supporting Cladly."}
              </CardDescription>
            </div>
          </div>
          {billingEnabled && tier !== "business" && !cancelAtPeriodEnd ? (
            <Button
              size="sm"
              disabled={checkoutPlan !== null || upgradingPlan !== null || portalLoading}
              onClick={() =>
                void handlePlanSelect(tier === "free" ? "pro" : "business")
              }
            >
              {checkoutPlan || upgradingPlan || portalLoading ? (
                <CircleNotch className="h-4 w-4 animate-spin" />
              ) : (
                `Upgrade to ${tier === "free" ? "Pro" : "Studio"}`
              )}
            </Button>
          ) : null}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {usageItems.map((item) => {
            const percent =
              item.limit !== null
                ? Math.min((item.used / item.limit) * 100, 100)
                : 100;

            return (
              <div
                key={item.label}
                className="rounded-clad-md border border-clad-border bg-clad-surface-2/60 p-4"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-medium text-clad-ink">{item.label}</p>
                  <p className="font-mono text-xs text-clad-ink-muted">
                    {item.used.toLocaleString()}
                    {item.limit !== null
                      ? ` / ${item.limit.toLocaleString()}`
                      : " · unlimited"}
                  </p>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-clad-surface">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      item.limit !== null
                        ? "bg-gradient-to-r from-clad-accent to-clad-accent-mid"
                        : "bg-clad-success/40",
                    )}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold tracking-tight text-clad-ink">
            Plans
          </h2>
          {billingEnabled && status?.yearlyBillingAvailable ? (
            <div className="flex items-center rounded-full border border-clad-border bg-clad-surface-2/80 p-1">
              <button
                type="button"
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                  billingInterval === "monthly"
                    ? "bg-clad-surface text-clad-ink shadow-sm"
                    : "text-clad-ink-muted",
                )}
                onClick={() => setBillingInterval("monthly")}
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
                onClick={() => setBillingInterval("yearly")}
              >
                Yearly · save ~20%
              </button>
            </div>
          ) : null}
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {MARKETING_PLANS.map((plan) => {
            const isCurrent = plan.id === tier;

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
                <p className="mt-2 text-sm text-clad-ink-muted">{plan.description}</p>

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
                    plan.id === "free" ||
                    checkoutPlan !== null ||
                    upgradingPlan !== null ||
                    portalLoading ||
                    isPending
                  }
                  onClick={() => {
                    if (plan.id === "pro" || plan.id === "business") {
                      void handlePlanSelect(plan.id);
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

      {billingEnabled && status?.hasPaymentMethod ? (
        <Card className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-clad-copper/15 text-clad-copper">
                <CreditCard className="h-5 w-5" weight="duotone" />
              </div>
              <div>
                <CardTitle>Payment & invoices</CardTitle>
                <CardDescription>
                  Update your card, view invoices, or cancel your subscription.
                </CardDescription>
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              disabled={portalLoading}
              onClick={() => void handlePortal()}
            >
              {portalLoading ? (
                <CircleNotch className="h-4 w-4 animate-spin" />
              ) : (
                "Manage billing"
              )}
            </Button>
          </div>
        </Card>
      ) : null}

      {billingEnabled && tier !== "free" ? (
        <Card className="border-clad-border-strong bg-clad-surface-2/40 p-5">
          <p className="text-sm font-medium text-clad-ink">Studio features coming soon</p>
          <p className="mt-1 text-sm text-clad-ink-muted">
            Custom domain, team members, and public API access are on the roadmap for
            Studio plan subscribers.
          </p>
        </Card>
      ) : null}
    </div>
  );
}
