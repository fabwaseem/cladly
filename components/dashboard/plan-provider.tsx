"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Crown, Sparkle } from "@phosphor-icons/react";
import Link from "next/link";
import { createContext, useCallback, useContext, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import type { FeatureKey } from "@/lib/billing/plans";
import { minimumTierForFeature, planDisplayName } from "@/lib/billing/plans";
import { getCreditsExhaustedModalContent } from "@/lib/billing/credits-modal-content";
import { refreshBillingAfterCheckout } from "@/lib/billing/refresh-after-checkout";
import type { PlanTier } from "@/lib/billing/tiers";
import { usePaddleCheckoutCompleted } from "@/components/billing/paddle-provider";
import { useBuyCreditPack } from "@/lib/hooks/use-buy-credit-pack";
import { usePlan } from "@/lib/hooks/use-plan";
import { dashboardRoutes } from "@/lib/dashboard/nav";

type UpgradeModalState = {
  open: boolean;
  feature?: FeatureKey;
  minimumTier?: PlanTier;
  title?: string;
  description?: string;
  variant?: "upgrade" | "credits";
};

type PlanUiContextValue = {
  openUpgrade: (options?: {
    feature?: FeatureKey;
    minimumTier?: PlanTier;
    title?: string;
    description?: string;
    variant?: "upgrade" | "credits";
  }) => void;
};

const PlanUiContext = createContext<PlanUiContextValue | null>(null);

export function PlanProvider({ children }: { children: React.ReactNode }) {
  const plan = usePlan();
  const queryClient = useQueryClient();
  const { purchaseCreditPack, buyingCredits } = useBuyCreditPack();
  const [modal, setModal] = useState<UpgradeModalState>({ open: false });

  usePaddleCheckoutCompleted((detail) => {
    void refreshBillingAfterCheckout(queryClient, detail);
  });

  const openUpgrade = useCallback(
    (options?: {
      feature?: FeatureKey;
      minimumTier?: PlanTier;
      title?: string;
      description?: string;
      variant?: "upgrade" | "credits";
    }) => {
      const minimumTier =
        options?.minimumTier ??
        (options?.feature ? minimumTierForFeature(options.feature) : "pro");

      setModal({
        open: true,
        feature: options?.feature,
        minimumTier,
        title: options?.title,
        description: options?.description,
        variant: options?.variant ?? "upgrade",
      });
    },
    [],
  );

  const value = useMemo(() => ({ openUpgrade }), [openUpgrade]);

  const tierLabel = modal.minimumTier
    ? planDisplayName(modal.minimumTier)
    : "Pro";
  const isCreditsModal = modal.variant === "credits";

  const creditsContent = isCreditsModal
    ? getCreditsExhaustedModalContent({
        billingEnabled: plan.billingEnabled,
        creditPackAvailable: plan.status?.creditPackAvailable,
        creditPack: plan.creditPack,
        tier: plan.tier,
      })
    : null;

  async function handleBuyCredits() {
    try {
      await purchaseCreditPack();
      setModal((current) => ({ ...current, open: false }));
    } catch {
      // Toast handled in hook.
    }
  }

  return (
    <PlanUiContext.Provider value={value}>
      {children}
      <Modal open={modal.open} onOpenChange={(open) => setModal((current) => ({ ...current, open }))}>
        <ModalContent className="max-w-md">
          <ModalHeader>
            <ModalTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-clad-accent" weight="duotone" />
              {isCreditsModal
                ? (modal.title ?? creditsContent?.title ?? "Cladly credits used up")
                : `Upgrade to ${tierLabel}`}
            </ModalTitle>
            <ModalDescription>
              {modal.description ??
                (isCreditsModal
                  ? creditsContent?.description
                  : `This feature is available on the ${tierLabel} plan.`)}
            </ModalDescription>
          </ModalHeader>
          <ModalFooter className="flex-col gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setModal((current) => ({ ...current, open: false }))}
            >
              {isCreditsModal && !creditsContent?.showUpgrade && !creditsContent?.showBuyCredits
                ? "Got it"
                : "Not now"}
            </Button>
            {isCreditsModal && creditsContent?.showBuyCredits ? (
              <Button size="sm" disabled={buyingCredits} onClick={() => void handleBuyCredits()}>
                {creditsContent.buyCreditsLabel}
              </Button>
            ) : null}
            {isCreditsModal ? (
              creditsContent?.showUpgrade ? (
                <Button size="sm" asChild>
                  <Link href={dashboardRoutes.billing}>
                    <Sparkle className="h-4 w-4" weight="duotone" />
                    {creditsContent.upgradeLabel}
                  </Link>
                </Button>
              ) : null
            ) : (
              <Button size="sm" asChild>
                <Link href={dashboardRoutes.billing}>
                  <Sparkle className="h-4 w-4" weight="duotone" />
                  View plans
                </Link>
              </Button>
            )}
          </ModalFooter>
        </ModalContent>
      </Modal>
    </PlanUiContext.Provider>
  );
}

export function useUpgradeModal() {
  const context = useContext(PlanUiContext);
  if (!context) {
    throw new Error("useUpgradeModal must be used within PlanProvider");
  }
  return context;
}

export function usePlanGate() {
  const { canUse, canAffordAi, tier, billingEnabled, aiEnabled } = usePlan();
  const { openUpgrade } = useUpgradeModal();

  function requireFeature(
    feature: FeatureKey,
    options?: { title?: string; description?: string },
  ): boolean {
    if (canUse(feature)) return true;
    openUpgrade({ feature, ...options });
    return false;
  }

  function requireAiCredits(
    feature: "aiSkin" | "aiSeo" | "aiEnhance",
    options?: { title?: string; description?: string },
  ): boolean {
    if (!aiEnabled) return false;
    if (canAffordAi(feature)) return true;
    openUpgrade({
      feature,
      variant: "credits",
      ...options,
    });
    return false;
  }

  return {
    canUse,
    canAffordAi,
    tier,
    billingEnabled,
    aiEnabled,
    requireFeature,
    requireAiCredits,
    openUpgrade,
  };
}
