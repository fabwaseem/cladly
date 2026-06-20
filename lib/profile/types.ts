export const PROFILE_TYPES = ["personal", "business"] as const;

export type ProfileType = (typeof PROFILE_TYPES)[number];

export const PROFILE_TYPE_LABELS: Record<ProfileType, string> = {
  personal: "Personal",
  business: "Business",
};

export const PROFILE_TYPE_DESCRIPTIONS: Record<ProfileType, string> = {
  personal: "For you — your page, your links, your audience",
  business: "For brands, teams, and organizations",
};

export function isProfileType(value: string): value is ProfileType {
  return PROFILE_TYPES.includes(value as ProfileType);
}
