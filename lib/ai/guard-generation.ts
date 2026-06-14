import "server-only";

import { NextResponse } from "next/server";

import { aiBurstLimitResponse, checkAiBurstLimit } from "@/lib/ai/rate-limit";
import {
  creditsExhaustedResponse,
  upgradeRequiredResponse,
} from "@/lib/billing/api-response";
import { requireFeature } from "@/lib/billing/access";
import {
  consumeAiCredits,
  requireAiCredits,
} from "@/lib/billing/ai-credits";
import { AI_CREDIT_COSTS, type AiFeatureKey } from "@/lib/billing/plans";

export async function guardAiGeneration(
  userId: string,
  feature: AiFeatureKey,
): Promise<NextResponse | null> {
  const denied = await requireFeature(userId, feature);
  if (denied) return upgradeRequiredResponse(denied);

  if (!checkAiBurstLimit(userId)) {
    return NextResponse.json(aiBurstLimitResponse(), { status: 429 });
  }

  const cost = AI_CREDIT_COSTS[feature];
  const creditsDenied = await requireAiCredits(userId, cost);
  if (creditsDenied) return creditsExhaustedResponse(creditsDenied);

  return null;
}

export async function chargeAiGeneration(
  userId: string,
  feature: AiFeatureKey,
): Promise<void> {
  await consumeAiCredits(userId, AI_CREDIT_COSTS[feature], feature);
}
