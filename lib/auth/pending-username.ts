import { usernameSchema } from "@/lib/validations/profile";

export const PENDING_USERNAME_KEY = "cladly_pending_username";

export function normalizePendingUsername(
  value: string | null | undefined,
): string {
  if (!value) return "";
  return value.trim().toLowerCase();
}

export function readUsernameParam(
  searchParams: { get: (key: string) => string | null },
): string {
  return normalizePendingUsername(searchParams.get("username"));
}

export function parsePendingUsername(
  value: string | null | undefined,
): string | null {
  const normalized = normalizePendingUsername(value);
  if (!normalized) return null;

  const parsed = usernameSchema.safeParse(normalized);
  return parsed.success ? parsed.data : null;
}

export function buildSignupHref(username?: string | null): string {
  const parsed = parsePendingUsername(username);
  if (!parsed) return "/signup";
  return `/signup?username=${encodeURIComponent(parsed)}`;
}

/**
 * Onboarding reads the username from this param first and falls back to
 * localStorage, so carrying it in the URL keeps the flow working when storage
 * is unavailable (private browsing, cross-device magic links).
 */
export function buildOnboardingHref(username?: string | null): string {
  const parsed = parsePendingUsername(username);
  if (!parsed) return "/onboarding";
  return `/onboarding?username=${encodeURIComponent(parsed)}`;
}

export function storePendingUsername(username: string | null | undefined) {
  if (typeof window === "undefined") return;

  const parsed = parsePendingUsername(username);
  if (parsed) {
    localStorage.setItem(PENDING_USERNAME_KEY, parsed);
    return;
  }

  localStorage.removeItem(PENDING_USERNAME_KEY);
}

export function readStoredPendingUsername(): string | null {
  if (typeof window === "undefined") return null;
  return parsePendingUsername(localStorage.getItem(PENDING_USERNAME_KEY));
}

export function clearStoredPendingUsername() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(PENDING_USERNAME_KEY);
}
