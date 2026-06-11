import "server-only";

import { parseClientIp } from "@/lib/ip";

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 50_000;

function sweepExpired(now: number) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt < now) buckets.delete(key);
  }
}

/**
 * Fixed-window in-memory rate limiter (per server instance). Good enough to
 * stop scripted abuse of public endpoints without external infrastructure.
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): boolean {
  const now = Date.now();

  if (buckets.size > MAX_BUCKETS) sweepExpired(now);

  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (bucket.count >= limit) return false;

  bucket.count += 1;
  return true;
}

/** Convenience wrapper keyed by client IP. Fails closed when IP is unknown. */
export function rateLimitByIp(
  headers: Headers,
  scope: string,
  limit: number,
  windowMs: number,
): boolean {
  const ip = parseClientIp(headers);
  if (!ip) return false;
  return rateLimit(`${scope}:${ip}`, limit, windowMs);
}
