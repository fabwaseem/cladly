import "server-only";

import { AI_BURST_PER_HOUR } from "@/lib/billing/plans";

const BURST_LIMIT = new Map<string, { count: number; resetAt: number }>();

/** Per-user burst limit across all AI routes (per server instance). */
export function checkAiBurstLimit(userId: string): boolean {
  const now = Date.now();
  const entry = BURST_LIMIT.get(userId);

  if (!entry || entry.resetAt < now) {
    BURST_LIMIT.set(userId, {
      count: 1,
      resetAt: now + 60 * 60 * 1000,
    });
    return true;
  }

  if (entry.count >= AI_BURST_PER_HOUR) {
    return false;
  }

  entry.count += 1;
  return true;
}

export function aiBurstLimitResponse() {
  return { error: "rate_limited" as const };
}
