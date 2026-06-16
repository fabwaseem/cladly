import type { BlockData } from "@/lib/blocks/types";
import type { SkinCustomizationDto, UserSkinCustomization } from "@/lib/skins/tokens";

export type BioLink = {
  id: string;
  platform: string;
  title: string;
  url: string;
};

export type BioBlock = BlockData;

export type BioProfile = {
  username: string;
  displayName: string;
  bio: string | null;
  avatarUrl?: string | null;
  skinId: string;
  hideBranding: boolean;
  /** Active custom skin tokens when skinId is custom.* or during draft preview. */
  skinCustomization?: SkinCustomizationDto | UserSkinCustomization | null;
  /** Ordered, enabled blocks for the page. */
  blocks: BioBlock[];
  /**
   * Link-shaped view over the blocks, derived via `bioLinksFromBlocks`.
   * Consumed by skins that don't render the full block set yet.
   */
  links: BioLink[];
  /** True inside the dashboard phone preview — forms simulate success. */
  preview?: boolean;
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
