import type { CreateBlockInput } from "@/lib/validations/blocks";
import { getPlatform, type PlatformId } from "@/lib/links/platforms";
import { normalizeUrl } from "@/lib/links/url";

export function buildOnboardingBlocks(input: {
  platformHandles: Partial<Record<PlatformId, string>>;
  additionalLinks: string[];
}): CreateBlockInput[] {
  const blocks: CreateBlockInput[] = [];

  const socialItems = Object.entries(input.platformHandles)
    .map(([platform, username]) => ({
      platform: platform as PlatformId,
      username: (username ?? "").trim(),
    }))
    .filter((item) => item.username.length > 0);

  if (socialItems.length > 0) {
    blocks.push({
      type: "social",
      config: {
        items: socialItems.map((item) => ({
          platform: item.platform,
          username: item.username.replace(/^@/, ""),
        })),
      },
    } as CreateBlockInput);
  }

  for (const rawUrl of input.additionalLinks) {
    const trimmed = rawUrl.trim();
    if (!trimmed) continue;

    let url = trimmed;
    try {
      url = normalizeUrl(trimmed);
    } catch {
      continue;
    }

    blocks.push({
      type: "link",
      config: {
        platform: "custom",
        title: "Link",
        url,
      },
    } as CreateBlockInput);
  }

  return blocks;
}

export function platformLabel(platform: PlatformId): string {
  return getPlatform(platform).name;
}
