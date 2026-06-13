import "server-only";

import { NextResponse } from "next/server";

import { UpgradeRequiredError } from "@/lib/billing/errors";
import type { FeatureKey } from "@/lib/billing/plans";
import { minimumTierForFeature } from "@/lib/billing/plans";

export function upgradeRequiredResponse(error: UpgradeRequiredError) {
  return NextResponse.json(
    {
      code: error.code,
      feature: error.feature,
      minimumTier: error.minimumTier,
      error: `This feature requires the ${error.minimumTier} plan.`,
    },
    { status: 403 },
  );
}

export function upgradeRequiredResponseForFeature(feature: FeatureKey) {
  return NextResponse.json(
    {
      code: "upgrade_required" as const,
      feature,
      minimumTier: minimumTierForFeature(feature),
      error: `This feature requires the ${minimumTierForFeature(feature)} plan.`,
    },
    { status: 403 },
  );
}

export function handleBillingError(error: unknown) {
  if (error instanceof UpgradeRequiredError) {
    return upgradeRequiredResponse(error);
  }
  return null;
}
