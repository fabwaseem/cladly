import "server-only";

import { NextResponse } from "next/server";

import { aiBurstLimitResponse, checkAiBurstLimit } from "@/lib/ai/rate-limit";
import { upgradeRequiredResponse } from "@/lib/billing/api-response";
import { requireFeature } from "@/lib/billing/access";
import type { AiFeatureKey } from "@/lib/billing/plans";

export async function guardAiGeneration(
  userId: string,
  feature: AiFeatureKey,
): Promise<NextResponse | null> {
  const denied = await requireFeature(userId, feature);
  if (denied) return upgradeRequiredResponse(denied);

  if (!checkAiBurstLimit(userId)) {
    return NextResponse.json(aiBurstLimitResponse(), { status: 429 });
  }

  return null;
}
