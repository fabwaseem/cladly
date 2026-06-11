import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Anti-abuse layer for public tracking endpoints.
 *
 * - Tokens are HMAC-signed server-side when the bio page renders, so requests
 *   crafted outside our frontend (Postman, scripts) fail without first
 *   scraping a live page.
 * - Origin/Referer must match the serving host, which blocks cross-site and
 *   most non-browser clients.
 * - Replayed tokens are neutralised by IP dedup windows in the services.
 */

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

function getSecret(): string {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) {
    throw new Error("BETTER_AUTH_SECRET is required for tracking tokens");
  }
  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

export function createTrackingToken(username: string): string {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  return `${expiresAt}.${sign(`${username.toLowerCase()}:${expiresAt}`)}`;
}

export function verifyTrackingToken(
  token: string,
  username: string,
): boolean {
  const dotIndex = token.indexOf(".");
  if (dotIndex === -1) return false;

  const expiresAt = Number(token.slice(0, dotIndex));
  const signature = token.slice(dotIndex + 1);

  if (!Number.isFinite(expiresAt) || expiresAt < Date.now() || !signature) {
    return false;
  }

  const expected = sign(`${username.toLowerCase()}:${expiresAt}`);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Accepts only requests whose Origin/Referer matches the serving host. */
export function isAllowedTrackingOrigin(headersList: Headers): boolean {
  const source = headersList.get("origin") ?? headersList.get("referer");
  if (!source) return false;

  let sourceHost: string;
  try {
    sourceHost = new URL(source).host;
  } catch {
    return false;
  }

  const requestHost = headersList.get("x-forwarded-host") ?? headersList.get("host");
  if (requestHost && sourceHost === requestHost) return true;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (appUrl) {
    try {
      if (sourceHost === new URL(appUrl).host) return true;
    } catch {
      // fall through
    }
  }

  return false;
}
