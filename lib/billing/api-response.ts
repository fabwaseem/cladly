import "server-only";

import { NextResponse } from "next/server";

import {
  CreditsExhaustedError,
  UpgradeRequiredError,
} from "@/lib/billing/errors";
import { PublishLimitError } from "@/lib/billing/plan-limits-enforcement";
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

export function creditsExhaustedResponse(error: CreditsExhaustedError) {
  return NextResponse.json(
    {
      code: error.code,
      remaining: error.remaining,
      allowance: error.allowance,
      periodEnd: error.periodEnd.toISOString(),
      error: "AI credit limit reached for this billing period.",
    },
    { status: 429 },
  );
}

export function publishLimitResponse(error: PublishLimitError) {
  return NextResponse.json(
    {
      code: error.code,
      error: error.message,
      blockingProfiles: error.blockingProfiles,
    },
    { status: 403 },
  );
}

export function handleBillingError(error: unknown) {
  if (error instanceof UpgradeRequiredError) {
    return upgradeRequiredResponse(error);
  }
  if (error instanceof CreditsExhaustedError) {
    return creditsExhaustedResponse(error);
  }
  if (error instanceof PublishLimitError) {
    return publishLimitResponse(error);
  }
  return null;
}
