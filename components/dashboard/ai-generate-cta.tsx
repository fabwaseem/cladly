"use client";

import { CircleNotch, Sparkle } from "@phosphor-icons/react";
import Link from "next/link";

import { usePlanGate } from "@/components/dashboard/plan-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { AiFeatureKey } from "@/lib/billing/plans";
import {
  getCreditsExhaustedHint,
  getCreditsExhaustedModalContent,
} from "@/lib/billing/credits-modal-content";
import { minimumTierForFeature, planDisplayName } from "@/lib/billing/plans";
import { usePlan } from "@/lib/hooks/use-plan";
import { cn } from "@/lib/utils";

type AiGenerateCtaProps = {
  feature: AiFeatureKey;
  description: string;
  href?: string;
  onGenerate?: () => void;
};

export function AiGenerateCta({
  feature,
  description,
  href,
  onGenerate,
}: AiGenerateCtaProps) {
  const { aiEnabled, aiCredits, canUse, canAffordAi, isPending: tierLoading, billingEnabled, tier, status } = usePlan();
  const { openUpgrade, requireFeature, requireAiCredits } = usePlanGate();

  const hasFeatureAccess = canUse(feature);
  const hasCredits = canAffordAi(feature);
  const canGenerate = aiEnabled && hasFeatureAccess && hasCredits;
  const requiredTier = minimumTierForFeature(feature);
  const requiredPlanName = planDisplayName(requiredTier);

  const creditsExhausted = getCreditsExhaustedModalContent({
    billingEnabled,
    creditPackAvailable: status?.creditPackAvailable,
    creditPack: status?.creditPack,
    tier,
  });
  const exhaustedHint = getCreditsExhaustedHint({
    billingEnabled,
    creditPackAvailable: status?.creditPackAvailable,
    creditPack: status?.creditPack,
    tier,
  });

  const featureLockedHint = `This feature is available on ${requiredPlanName}.`;

  if (!aiEnabled) return null;

  function handleGenerateClick() {
    if (!requireFeature(feature)) return;
    if (!requireAiCredits(feature)) return;
    onGenerate?.();
  }

  const primaryButton = (
    <>
      <Sparkle className="h-4 w-4" weight="fill" />
      Generate with AI
    </>
  );

  return (
    <Card className="overflow-hidden p-0 ring-1 ring-clad-accent/25">
      <div
        className={cn(
          "flex flex-col gap-4 bg-gradient-to-br from-violet-500/20 via-fuchsia-500/10 to-amber-400/15 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-6",
          !canGenerate && !tierLoading && "opacity-95",
        )}
      >
        <div className="flex min-w-0 items-start gap-4 sm:items-center">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-clad-accent/15 text-clad-accent">
            <Sparkle className="h-6 w-6" weight="duotone" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-lg font-bold text-clad-ink sm:text-xl">
                Generate with AI
              </h3>
              <Badge variant="pro" className="text-[10px]">
                {aiCredits.remaining} Cladly credits
              </Badge>
            </div>
            <p className="mt-1 max-w-xl text-sm text-clad-ink-muted">
              {!hasFeatureAccess
                ? featureLockedHint
                : canGenerate
                  ? description
                  : exhaustedHint}
            </p>
          </div>
        </div>

        {tierLoading ? (
          <Button size="sm" disabled className="w-full shrink-0 sm:w-auto">
            <CircleNotch className="h-4 w-4 animate-spin" />
            Loading…
          </Button>
        ) : canGenerate ? (
          href ? (
            <Button size="sm" className="w-full shrink-0 sm:w-auto" asChild>
              <Link href={href} scroll={false} replace>
                {primaryButton}
              </Link>
            </Button>
          ) : (
            <Button
              size="sm"
              className="w-full shrink-0 sm:w-auto"
              onClick={handleGenerateClick}
            >
              {primaryButton}
            </Button>
          )
        ) : !hasFeatureAccess ? (
          <Button
            variant="secondary"
            size="sm"
            className="w-full shrink-0 sm:w-auto"
            onClick={() => openUpgrade({ feature, variant: "upgrade" })}
          >
            Upgrade to {requiredPlanName}
          </Button>
        ) : creditsExhausted.showUpgrade ? (
          <Button
            variant="secondary"
            size="sm"
            className="w-full shrink-0 sm:w-auto"
            onClick={() => openUpgrade({ feature, variant: "credits" })}
          >
            {creditsExhausted.upgradeLabel}
          </Button>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            className="w-full shrink-0 sm:w-auto"
            onClick={() => openUpgrade({ feature, variant: "credits" })}
          >
            Learn more
          </Button>
        )}
      </div>
    </Card>
  );
}
