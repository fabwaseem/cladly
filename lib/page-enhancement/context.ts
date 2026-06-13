import type { ProfileDto } from "@/lib/api/types";
import { blockDisplayTitle, blockSummary } from "@/lib/blocks/registry";
import { getSkinMeta } from "@/lib/skins/registry";
import { getProfessionLabel } from "@/lib/professions";

export function buildPageEnhancementContext(profile: ProfileDto) {
  const profession = getProfessionLabel(
    profile.profession,
    profile.professionOther,
  );

  return {
    username: profile.username,
    displayName: profile.displayName,
    bio: profile.bio,
    profession,
    professionId: profile.profession,
    professionOther: profile.professionOther,
    profileId: profile.id,
    skinId: profile.skinId,
    baseSkinId: profile.baseSkinId,
    activeSkinName: getSkinMeta(profile.baseSkinId).name,
    blockCount: profile.blocks.length,
    enabledBlockCount: profile.blocks.filter((block) => block.enabled).length,
    blocks: profile.blocks.map((block) => ({
      id: block.id,
      type: block.type,
      enabled: block.enabled,
      position: block.position,
      title: blockDisplayTitle(block),
      summary: blockSummary(block),
      config: block.config,
    })),
  };
}

export type PageEnhancementContext = ReturnType<typeof buildPageEnhancementContext>;
