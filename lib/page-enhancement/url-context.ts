import type { BlockDto } from "@/lib/api/types";
import type { BlockType } from "@/lib/blocks/types";
import { blockTrackedUrls } from "@/lib/blocks/types";
import {
  getPlatform,
  isPresetPlatform,
  PRESET_PLATFORMS,
} from "@/lib/links/platforms";

export type KnownUrl = {
  title?: string;
  url: string;
  sourceBlockType: BlockType;
};

export type SocialProfile = {
  platform: string;
  username: string;
  url: string;
};

function isUsableUrl(url: string | undefined | null): url is string {
  const trimmed = url?.trim();
  return Boolean(trimmed && trimmed.startsWith("http"));
}

function detectSocialFromUrl(url: string): SocialProfile | null {
  for (const preset of PRESET_PLATFORMS) {
    const username = preset.parseUsername(url);
    if (username) {
      return {
        platform: preset.id,
        username,
        url: preset.buildUrl(username),
      };
    }
  }
  return null;
}

function linkTitle(
  block: BlockDto,
  url: string,
  index?: number,
): string | undefined {
  switch (block.type) {
    case "link":
      return block.config.title || undefined;
    case "linkGroup": {
      const item = block.config.items[index ?? 0];
      return item?.title || undefined;
    }
    case "button":
      return block.config.label || undefined;
    case "buttonGroup": {
      const item = block.config.items[index ?? 0];
      return item?.label || undefined;
    }
    case "banner":
      return block.config.title || block.config.buttonLabel || undefined;
    case "social": {
      const item = block.config.items[index ?? 0];
      if (item) {
        return getPlatform(item.platform).name;
      }
      return undefined;
    }
    case "product":
      return block.config.title || undefined;
    case "download":
      return block.config.title || undefined;
    case "embed":
      return block.config.title || undefined;
    default:
      return undefined;
  }
}

function collectUrlsFromBlock(block: BlockDto): KnownUrl[] {
  const result: KnownUrl[] = [];
  const tracked = blockTrackedUrls(block);

  for (const [index, entry] of tracked.entries()) {
    if (!isUsableUrl(entry.url)) continue;
    const known: KnownUrl = {
      url: entry.url.trim(),
      sourceBlockType: block.type,
    };
    const title = linkTitle(block, entry.url, index);
    if (title) known.title = title;
    result.push(known);
  }

  return result;
}

function collectSocialFromBlock(block: BlockDto): SocialProfile[] {
  if (block.type === "social") {
    return block.config.items
      .filter((item) => isUsableUrl(item.url) && isPresetPlatform(item.platform))
      .map((item) => {
        const username =
          getPlatform(item.platform).parseUsername(item.url) ?? "";
        return username
          ? {
              platform: item.platform,
              username,
              url: item.url.trim(),
            }
          : null;
      })
      .filter((entry): entry is SocialProfile => entry !== null);
  }

  if (block.type === "link" && isPresetPlatform(block.config.platform)) {
    if (!isUsableUrl(block.config.url)) return [];
    const username = getPlatform(block.config.platform).parseUsername(
      block.config.url,
    );
    if (!username) return [];
    return [
      {
        platform: block.config.platform,
        username,
        url: block.config.url.trim(),
      },
    ];
  }

  if (block.type === "linkGroup") {
    return block.config.items.flatMap((item) => {
      if (!isUsableUrl(item.url)) return [];
      if (isPresetPlatform(item.platform)) {
        const username = getPlatform(item.platform).parseUsername(item.url);
        if (username) {
          return [
            {
              platform: item.platform,
              username,
              url: item.url.trim(),
            },
          ];
        }
      }
      const detected = detectSocialFromUrl(item.url);
      return detected ? [detected] : [];
    });
  }

  return [];
}

function dedupeUrls(urls: KnownUrl[]): KnownUrl[] {
  const seen = new Set<string>();
  const result: KnownUrl[] = [];
  for (const entry of urls) {
    const key = entry.url.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(entry);
  }
  return result;
}

function dedupeSocialProfiles(profiles: SocialProfile[]): SocialProfile[] {
  const seen = new Set<string>();
  const result: SocialProfile[] = [];
  for (const entry of profiles) {
    const key = `${entry.platform}:${entry.username.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(entry);
  }
  return result;
}

export function extractEnhancementUrlContext(blocks: BlockDto[]) {
  const knownUrls: KnownUrl[] = [];
  const socialProfiles: SocialProfile[] = [];

  for (const block of blocks) {
    if (!block.enabled) continue;
    knownUrls.push(...collectUrlsFromBlock(block));
    socialProfiles.push(...collectSocialFromBlock(block));

    for (const entry of blockTrackedUrls(block)) {
      if (!isUsableUrl(entry.url)) continue;
      const detected = detectSocialFromUrl(entry.url);
      if (detected) socialProfiles.push(detected);
    }
  }

  return {
    knownUrls: dedupeUrls(knownUrls),
    socialProfiles: dedupeSocialProfiles(socialProfiles),
  };
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function computeTargetBlockCount(_blockCount: number): number {
  return randomInt(8, 12);
}
