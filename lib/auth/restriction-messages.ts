const ISO_DATE_RE =
  /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})/;

export function parseRestrictionExpires(
  message: string | null | undefined,
): string | null {
  if (!message) return null;

  const trimmed = message.trim();
  if (ISO_DATE_RE.test(trimmed)) return trimmed;

  const match = trimmed.match(ISO_DATE_RE);
  return match?.[0] ?? null;
}

export function restrictionRedirectPath(
  error: string | null | undefined,
  description: string | null | undefined,
  email?: string | null,
): string {
  if (error === "SUSPENDED_USER") {
    const params = new URLSearchParams();
    const expires = parseRestrictionExpires(description);
    if (expires) params.set("expires", expires);
    if (description && !expires) params.set("reason", description);
    if (email) params.set("email", email);
    return `/account-suspended?${params.toString()}`;
  }

  if (error === "BANNED_USER") {
    const params = new URLSearchParams();
    if (description) params.set("reason", description);
    if (email) params.set("email", email);
    return `/account-banned?${params.toString()}`;
  }

  const params = new URLSearchParams();
  if (email) params.set("email", email);
  return `/account-banned?${params.toString()}`;
}
