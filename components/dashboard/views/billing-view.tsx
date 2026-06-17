"use client";

import {
  WarningCircle,
  CircleNotch,
  Gift,
  Sparkle,
} from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { BillingCard } from "@/components/billing/billing-card";
import { ManageSubscriptionButton } from "@/components/billing/manage-subscription-button";
import {
  usePaddle,
  usePaddleCheckoutCompleted,
} from "@/components/billing/paddle-provider";
import { PricingTable } from "@/components/billing/pricing-table";
import { UpgradeButton } from "@/components/billing/upgrade-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  startCheckout,
  buyCreditPack,
  openBillingPortal,
  confirmCheckout,
  syncBilling,
  upgradePlan,
  reactivateSubscription,
} from "@/lib/api/billing-client";
import type { BillingInterval } from "@/lib/billing/plans";
import type { PaidPlanId } from "@/lib/api/billing-client";
import { CREDIT_PACK_PRICE_DISPLAY, CREDIT_PACK_SIZE, planDisplayName } from "@/lib/billing/plans";
import { TIER_RANK, type PlanTier } from "@/lib/billing/tiers";
import { PLAN_QUERY_KEY, usePlan } from "@/lib/hooks/use-plan";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

export function BillingView({
  billingEnabledFromServer,
}: {
  billingEnabledFromServer: boolean;
}) {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const {
    status,
    tier,
    billingEnabled: billingEnabledFromApi,
    aiEnabled,
    isPending,
  } = usePlan();
  const billingEnabled = billingEnabledFromApi ?? billingEnabledFromServer;
  const { openCheckout } = usePaddle();
  const [checkoutPlan, setCheckoutPlan] = useState<PaidPlanId | null>(null);
  const [upgradingPlan, setUpgradingPlan] = useState<PaidPlanId | null>(null);
  const [billingInterval, setBillingInterval] =
    useState<BillingInterval>("monthly");
  const [portalLoading, setPortalLoading] = useState(false);
  const [reactivating, setReactivating] = useState(false);
  const [buyingCredits, setBuyingCredits] = useState(false);

  const invalidatePlan = () => {
    void queryClient.invalidateQueries({ queryKey: PLAN_QUERY_KEY });
  };

  usePaddleCheckoutCompleted(() => {
    setCheckoutPlan(null);
    toast.success("Subscription updated");
    void (async () => {
      try {
        await confirmCheckout();
      } catch {
        // Webhook may have already synced.
      }
      invalidatePlan();
    })();
  });

  useEffect(() => {
    const checkout = searchParams.get("checkout");
    const portal = searchParams.get("portal");

    if (checkout === "credits") {
      toast.success("Cladly credits added to your account");
      invalidatePlan();
      return;
    }

    if (checkout === "success") {
      void (async () => {
        try {
          await confirmCheckout();
        } catch {
          // Webhook may have already synced.
        }
        toast.success("Subscription updated");
        invalidatePlan();
      })();
      return;
    }

    if (portal === "return" && billingEnabled) {
      void (async () => {
        try {
          await syncBilling();
        } catch {
          // Ignore — status query may still reflect Paddle via webhooks.
        }
        invalidatePlan();
      })();
    }
  }, [searchParams, billingEnabled]);

  async function handlePortal() {
    setPortalLoading(true);
    try {
      const { url } = await openBillingPortal();
      window.location.href = url;
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not open billing portal",
      );
      setPortalLoading(false);
    }
  }

  async function handleCheckout(plan: PaidPlanId) {
    setCheckoutPlan(plan);
    try {
      const payload = await startCheckout(plan, billingInterval);
      await openCheckout(payload);
      setCheckoutPlan(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed");
      setCheckoutPlan(null);
    }
  }

  async function handleBuyCredits() {
    setBuyingCredits(true);
    try {
      const payload = await buyCreditPack();
      await openCheckout(payload);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not start credit checkout",
      );
    } finally {
      setBuyingCredits(false);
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
      invalidatePlan();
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
      invalidatePlan();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not renew subscription",
      );
    } finally {
      setReactivating(false);
    }
  }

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

  const usageItems = [
    {
      label: "Pages",
      used: status?.usage.pages ?? 0,
      limit: status?.limits.maxTotalPages ?? 1,
    },
    {
      label: "Links",
      used: status?.usage.links ?? 0,
      limit: null as number | null,
    },
    {
      label: "Cladly credits",
      used: status?.usage.aiCreditsUsed ?? 0,
      limit: status?.usage.aiCreditsAllowance ?? 0,
    },
  ];

  const currentPlanName = planDisplayName(tier);
  const cancelAtPeriodEnd = status?.subscription?.cancelAtPeriodEnd ?? false;
  const periodEndDate = status?.subscription?.currentPeriodEnd
    ? new Date(status.subscription.currentPeriodEnd)
    : null;
  const periodEndLabel = periodEndDate?.toLocaleDateString(undefined, {
    dateStyle: "long",
  });

  return (
    <div className="relative space-y-6">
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
                <p className="font-medium text-clad-ink">
                  Your plan is scheduled to cancel
                </p>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-clad-ink-muted">
                  Your {currentPlanName} plan ends on {periodEndLabel}. After
                  that date you&apos;ll lose access to paid features unless you
                  resubscribe.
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

      <BillingCard
        tier={tier}
        cancelAtPeriodEnd={cancelAtPeriodEnd}
        periodEndLabel={periodEndLabel}
        aiEnabled={aiEnabled}
        usageItems={usageItems}
        manageBilling={
          billingEnabled && status?.hasPaymentMethod ? (
            <ManageSubscriptionButton
              variant="button"
              loading={portalLoading}
              disabled={portalLoading}
              onClick={() => void handlePortal()}
            />
          ) : undefined
        }
        action={
          billingEnabled && tier !== "business" && !cancelAtPeriodEnd ? (
            <UpgradeButton
              tier={tier}
              targetPlan={tier === "free" ? "pro" : "business"}
              loading={
                checkoutPlan !== null || upgradingPlan !== null || portalLoading
              }
              disabled={
                checkoutPlan !== null || upgradingPlan !== null || portalLoading
              }
              onClick={handlePlanSelect}
            />
          ) : undefined
        }
      />

      {billingEnabled && status?.creditPackAvailable ? (
        <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <p className="font-medium text-clad-ink">Need more Cladly credits?</p>
            <p className="mt-1 text-sm text-clad-ink-muted">
              Buy {CREDIT_PACK_SIZE} Cladly credits for {CREDIT_PACK_PRICE_DISPLAY} — use them
              anytime when building or refreshing pages.
            </p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            disabled={buyingCredits || checkoutPlan !== null}
            onClick={() => void handleBuyCredits()}
          >
            {buyingCredits ? (
              <CircleNotch className="h-4 w-4 animate-spin" />
            ) : (
              `Buy ${CREDIT_PACK_SIZE} Cladly credits`
            )}
          </Button>
        </Card>
      ) : null}

      <PricingTable
        tier={tier}
        billingEnabled={billingEnabled}
        billingInterval={billingInterval}
        aiEnabled={aiEnabled}
        checkoutPlan={checkoutPlan}
        upgradingPlan={upgradingPlan}
        portalLoading={portalLoading}
        isPending={isPending}
        onIntervalChange={setBillingInterval}
        onSelectPlan={handlePlanSelect}
      />
    </div>
  );
}
