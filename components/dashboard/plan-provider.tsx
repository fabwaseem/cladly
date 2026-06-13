"use client";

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
import type { PlanTier } from "@/lib/billing/tiers";
import { usePlan } from "@/lib/hooks/use-plan";
import { dashboardRoutes } from "@/lib/dashboard/nav";

type UpgradeModalState = {
  open: boolean;
  feature?: FeatureKey;
  minimumTier?: PlanTier;
  title?: string;
  description?: string;
};

type PlanUiContextValue = {
  openUpgrade: (options?: {
    feature?: FeatureKey;
    minimumTier?: PlanTier;
    title?: string;
    description?: string;
  }) => void;
};

const PlanUiContext = createContext<PlanUiContextValue | null>(null);

export function PlanProvider({ children }: { children: React.ReactNode }) {
  const plan = usePlan();
  const [modal, setModal] = useState<UpgradeModalState>({ open: false });

  const openUpgrade = useCallback(
    (options?: {
      feature?: FeatureKey;
      minimumTier?: PlanTier;
      title?: string;
      description?: string;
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
      });
    },
    [],
  );

  const value = useMemo(() => ({ openUpgrade }), [openUpgrade]);

  const tierLabel = modal.minimumTier
    ? planDisplayName(modal.minimumTier)
    : "Pro";

  return (
    <PlanUiContext.Provider value={value}>
      {children}
      <Modal open={modal.open} onOpenChange={(open) => setModal((current) => ({ ...current, open }))}>
        <ModalContent className="max-w-md">
          <ModalHeader>
            <ModalTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-clad-accent" weight="duotone" />
              Upgrade to {tierLabel}
            </ModalTitle>
            <ModalDescription>
              {modal.description ??
                `This feature is available on the ${tierLabel} plan.`}
            </ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setModal((current) => ({ ...current, open: false }))}
            >
              Not now
            </Button>
            <Button size="sm" asChild>
              <Link href={dashboardRoutes.billing}>
                <Sparkle className="h-4 w-4" weight="duotone" />
                View plans
              </Link>
            </Button>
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
  const { canUse, tier, billingEnabled, aiEnabled } = usePlan();
  const { openUpgrade } = useUpgradeModal();

  function requireFeature(
    feature: FeatureKey,
    options?: { title?: string; description?: string },
  ): boolean {
    if (canUse(feature)) return true;
    openUpgrade({ feature, ...options });
    return false;
  }

  return { canUse, tier, billingEnabled, aiEnabled, requireFeature, openUpgrade };
}
