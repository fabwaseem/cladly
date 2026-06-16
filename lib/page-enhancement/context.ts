import type { ProfileDto } from "@/lib/api/types";
import { getProfessionLabel } from "@/lib/professions";

import { serializeBlocksForEnhancement } from "./block-context";

export function buildPageEnhancementContext(profile: ProfileDto) {
  const { blocks, nonEnhanceable } = serializeBlocksForEnhancement(profile.blocks);

  return {
    profileId: profile.id,
    username: profile.username,
    displayName: profile.displayName,
    bio: profile.bio,
    profession: getProfessionLabel(
      profile.profession,
      profile.professionOther,
    ),
    blockCount: blocks.length,
    blocks,
    nonEnhanceable,
  };
}

export type PageEnhancementContext = ReturnType<typeof buildPageEnhancementContext>;
