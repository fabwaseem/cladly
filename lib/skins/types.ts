export type BioLink = {
  id: string;
  platform: string;
  title: string;
  url: string;
};

export type BioProfile = {
  username: string;
  displayName: string;
  bio: string | null;
  accentColor: string | null;
  skinId: string;
  hideBranding: boolean;
  fontId: string;
  links: BioLink[];
};

export type SkinProps = {
  profile: BioProfile;
};

export type SkinMeta = {
  id: string;
  name: string;
  profession: string;
  tagline: string;
  description: string;
  /** Tailwind gradient classes used for the picker card thumbnail. */
  previewAccent: string;
  /** Meta-only skin: shown in marketing/pickers but not selectable yet. */
  comingSoon?: boolean;
};
