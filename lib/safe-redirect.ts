/**
 * Only allows same-origin relative paths, blocking open redirects like
 * `?callbackUrl=https://evil.com`, `//evil.com`, or `/\evil.com`.
 */
export function safeCallbackUrl(
  raw: string | null | undefined,
  fallback = "/dashboard",
): string {
  if (!raw) return fallback;
  if (!raw.startsWith("/")) return fallback;
  if (raw.startsWith("//") || raw.startsWith("/\\")) return fallback;
  return raw;
}
