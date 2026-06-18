import type { ProfileDto } from "@/lib/api/types";
import { getProfessionLabel } from "@/lib/professions";
import { PROFILE_TYPE_LABELS } from "@/lib/profile/types";
import { sanitizePublicUrl } from "@/lib/links/url";
import { absoluteUrl } from "@/lib/seo/site";
import { getSkinMeta } from "@/lib/skins/registry";

import { serializeBlocksForEnhancement } from "./block-context";
import {
  computeTargetBlockCount,
  extractEnhancementUrlContext,
} from "./url-context";

function countBlocksByType(blocks: ProfileDto["blocks"]) {
  const counts: Record<string, number> = {};
  for (const block of blocks) {
    if (!block.enabled) continue;
    counts[block.type] = (counts[block.type] ?? 0) + 1;
  }
  return counts;
}

export function buildPageEnhancementContext(profile: ProfileDto) {
  const { blocks, nonEnhanceable } = serializeBlocksForEnhancement(
    profile.blocks,
  );
  const skin = getSkinMeta(profile.baseSkinId);
  const { knownUrls, socialProfiles } = extractEnhancementUrlContext(
    profile.blocks,
  );
  const targetBlockCount = computeTargetBlockCount(blocks.length);

  return {
    profileId: profile.id,
    username: profile.username,
    displayName: profile.displayName,
    bio: profile.bio,
    profession: getProfessionLabel(profile.profession, profile.professionOther),
    profileType: PROFILE_TYPE_LABELS[profile.profileType],
    skinId: profile.baseSkinId,
    skinName: skin.name,
    skinProfession: skin.profession,
    published: profile.published,
    publicUrl: sanitizePublicUrl(absoluteUrl(`/${profile.username}`)),
    hasAvatar: Boolean(profile.avatarUrl?.trim()),
    blockCount: blocks.length,
    nonEnhanceableCount: nonEnhanceable.length,
    blockTypesPresent: countBlocksByType(profile.blocks),
    blocks,
    nonEnhanceable,
    knownUrls,
    socialProfiles,
    targetBlockCount,
  };
}

export type PageEnhancementContext = ReturnType<
  typeof buildPageEnhancementContext
>;
