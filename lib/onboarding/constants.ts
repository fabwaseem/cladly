import type { PlatformId } from "@/lib/links/platforms";

export const ONBOARDING_STEPS = [
  // "intent",
  "username",
  "skin",
  "platforms",
  "links",
  "profile",
  "success",
] as const;

export type OnboardingStepId = (typeof ONBOARDING_STEPS)[number];

export const ONBOARDING_PLATFORM_IDS: PlatformId[] = [
  "instagram",
  "whatsapp",
  "tiktok",
  "youtube",
  "spotify",
  "threads",
  "facebook",
  "x",
  "soundcloud",
  "snapchat",
  "pinterest",
  "patreon",
  "twitch",
  "discord",
];

export const MAX_ONBOARDING_PLATFORMS = 5;
export const MAX_ONBOARDING_ADDITIONAL_LINKS = 10;
export const INITIAL_ADDITIONAL_LINK_COUNT = 1;

export const ONBOARDING_SKIN_IDS = [
  "skin.base",
  "skin.encore",
  "skin.stage",
  "skin.atelier",
  "skin.rounds",
  "skin.lens",
  "skin.plate",
  "skin.brief",
  "skin.form",
  "skin.chalk",
  "skin.terminal",
  "skin.verse",
] as const;
