import type { ProfileDto, BlockDto } from "@/lib/api/types";
import type { PageEnhancementSuggestion } from "@/lib/page-enhancement/types";

export function profileWithEnhancementPreview(
  profile: ProfileDto,
  suggestion: PageEnhancementSuggestion,
): ProfileDto {
  return {
    ...profile,
    bio: suggestion.bio ?? profile.bio,
    blocks: suggestion.blocks.map(
      (block, index) =>
        ({
          id: `enhance-preview-${index}`,
          type: block.type,
          config: block.config,
          position: index,
          enabled: true,
        }) as BlockDto,
    ),
  };
}
