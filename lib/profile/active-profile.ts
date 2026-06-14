export const ACTIVE_PROFILE_STORAGE_KEY = "cladly:activeProfileId";

const ACTIVE_PROFILE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function activeProfileCookieValue(profileId: string) {
  return `${ACTIVE_PROFILE_STORAGE_KEY}=${encodeURIComponent(profileId)}; path=/; max-age=${ACTIVE_PROFILE_COOKIE_MAX_AGE}; SameSite=Lax`;
}

export function clearActiveProfileCookieValue() {
  return `${ACTIVE_PROFILE_STORAGE_KEY}=; path=/; max-age=0; SameSite=Lax`;
}

export async function getActiveProfileIdFromCookie(): Promise<string | null> {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  return cookieStore.get(ACTIVE_PROFILE_STORAGE_KEY)?.value ?? null;
}
