import type { BlockData } from "@/lib/blocks/types";
import type { ProfileType } from "@/lib/profile/types";
import type { SkinCustomizationDto } from "@/lib/skins/tokens";

export type BlockingPublishedProfile = {
  id: string;
  displayName: string | null;
  username: string;
};

export type BlockDto = BlockData & {
  position: number;
  enabled: boolean;
};

export type ProfileSummaryDto = {
  id: string;
  userId: string;
  username: string;
  displayName: string | null;
  profileType: ProfileType;
  bio: string | null;
  avatarUrl: string | null;
  profession: string | null;
  professionOther: string | null;
  skinId: string;
  published: boolean;
  adminDisabled: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
};

export type ProfileDto = ProfileSummaryDto & {
  baseSkinId: string;
  seoTitle: string | null;
  seoDescription: string | null;
  seoKeywords: string | null;
  seoCanonicalUrl: string | null;
  seoRobotsNoIndex: boolean;
  seoRobotsNoFollow: boolean;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImageUrl: string | null;
  ogType: string | null;
  ogLocale: string | null;
  twitterCard: string | null;
  twitterTitle: string | null;
  twitterDescription: string | null;
  twitterImageUrl: string | null;
  twitterSite: string | null;
  faviconUrl: string | null;
  themeColor: string | null;
  hideBranding: boolean;
  skinCustomization: SkinCustomizationDto | null;
  customSkins: SkinCustomizationDto[];
  createdAt: string;
  updatedAt: string;
  blocks: BlockDto[];
};
