import type { BlockData } from "@/lib/blocks/types";

export type BlockDto = BlockData & {
  position: number;
  enabled: boolean;
};

export type ProfileSummaryDto = {
  id: string;
  userId: string;
  username: string;
  displayName: string | null;
  bio: string | null;
  profession: string | null;
  professionOther: string | null;
  skinId: string;
  accentColor: string | null;
  fontId: string;
  published: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
};

export type ProfileDto = ProfileSummaryDto & {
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
  createdAt: string;
  updatedAt: string;
  blocks: BlockDto[];
};
