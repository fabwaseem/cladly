import type { BlockDto, ProfileDto, ProfileSummaryDto } from "@/lib/api/types";
import type { BlockConfig, BlockData, BlockType } from "@/lib/blocks/types";
import { isBlockType } from "@/lib/blocks/types";
import { resolveBaseSkinId } from "@/lib/skins/custom-skin-id";
import type {
  ProfileSummary,
  ProfileWithBlocks,
} from "@/lib/services/profile";
import {
  getActiveSkinCustomization,
  listCustomSkinsForProfile,
} from "@/lib/services/skin-customization";

type BlockRecord = ProfileWithBlocks["blocks"][number];

export function serializeBlock(block: BlockRecord): BlockDto {
  const type: BlockType = isBlockType(block.type) ? block.type : "link";

  return {
    id: block.id,
    type,
    config: block.config as BlockConfig,
    position: block.position,
    enabled: block.enabled,
  } as BlockData & { position: number; enabled: boolean };
}

export function serializeProfileSummary(
  profile: ProfileSummary,
): ProfileSummaryDto {
  return {
    id: profile.id,
    userId: profile.userId,
    username: profile.username,
    displayName: profile.displayName,
    profileType: profile.profileType,
    bio: profile.bio,
    avatarUrl: profile.avatarUrl,
    profession: profile.profession,
    professionOther: profile.professionOther,
    skinId: profile.skinId,
    published: profile.published,
    adminDisabled: profile.adminDisabled,
    views: profile.views,
    createdAt: profile.createdAt.toISOString(),
    updatedAt: profile.updatedAt.toISOString(),
  };
}

export async function serializeProfile(
  profile: ProfileWithBlocks,
): Promise<ProfileDto> {
  const [skinCustomization, customSkins] = await Promise.all([
    getActiveSkinCustomization(profile.id, profile.skinId),
    listCustomSkinsForProfile(profile.id),
  ]);

  return {
    ...serializeProfileSummary(profile),
    baseSkinId: resolveBaseSkinId(profile.skinId, skinCustomization),
    skinCustomization,
    customSkins,
    seoTitle: profile.seoTitle,
    seoDescription: profile.seoDescription,
    seoKeywords: profile.seoKeywords,
    seoCanonicalUrl: profile.seoCanonicalUrl,
    seoRobotsNoIndex: profile.seoRobotsNoIndex,
    seoRobotsNoFollow: profile.seoRobotsNoFollow,
    ogTitle: profile.ogTitle,
    ogDescription: profile.ogDescription,
    ogImageUrl: profile.ogImageUrl,
    ogType: profile.ogType,
    ogLocale: profile.ogLocale,
    twitterCard: profile.twitterCard,
    twitterTitle: profile.twitterTitle,
    twitterDescription: profile.twitterDescription,
    twitterImageUrl: profile.twitterImageUrl,
    twitterSite: profile.twitterSite,
    faviconUrl: profile.faviconUrl,
    themeColor: profile.themeColor,
    hideBranding: profile.hideBranding,
    blocks: profile.blocks.map(serializeBlock),
  };
}
