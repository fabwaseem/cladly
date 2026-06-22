import { getPlatform, type PlatformId } from "@/lib/links/platforms";
import { isValidPublicUrl, normalizeUrl } from "@/lib/links/url";

export function validateOnboardingPlatformHandle(
  platform: PlatformId,
  value: string,
): string | undefined {
  const trimmed = value.trim().replace(/^@/, "");
  if (!trimmed) return undefined;

  const preset = getPlatform(platform);
  if (!preset.usernamePattern.test(trimmed)) {
    return preset.usernameHint;
  }

  return undefined;
}

export function validateOnboardingPlatformHandles(
  selectedPlatforms: PlatformId[],
  platformHandles: Partial<Record<PlatformId, string>>,
): Partial<Record<PlatformId, string>> {
  const errors: Partial<Record<PlatformId, string>> = {};

  for (const platform of selectedPlatforms) {
    const message = validateOnboardingPlatformHandle(
      platform,
      platformHandles[platform] ?? "",
    );
    if (message) {
      errors[platform] = message;
    }
  }

  return errors;
}

export function validateOnboardingAdditionalLink(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;

  try {
    const url = normalizeUrl(trimmed);
    if (!isValidPublicUrl(url)) {
      return "Enter a valid URL with a real domain";
    }
  } catch {
    return "Enter a valid URL";
  }

  return undefined;
}

export function validateOnboardingAdditionalLinks(
  links: string[],
): (string | undefined)[] {
  return links.map((link) => validateOnboardingAdditionalLink(link));
}

export function hasOnboardingLinkErrors(
  platformErrors: Partial<Record<PlatformId, string>>,
  additionalErrors: (string | undefined)[],
): boolean {
  return (
    Object.keys(platformErrors).length > 0 ||
    additionalErrors.some((message) => Boolean(message))
  );
}
