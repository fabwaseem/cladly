import {
  getPlatform,
  isPresetPlatform,
  PRESET_PLATFORMS,
} from "@/lib/links/platforms";

import { AI_ENHANCE_BLOCK_TYPES } from "./types";

function clampString(value: unknown, max: number): string | null {
  if (value == null) return null;
  const text = String(value).trim();
  if (!text) return null;
  return text.length > max ? text.slice(0, max) : text;
}

function inferBlockType(config: Record<string, unknown>): string | null {
  if ("content" in config && "style" in config) return "text";
  if ("quote" in config) return "quote";
  if (
    "style" in config &&
    "spacing" in config &&
    !("content" in config) &&
    !("title" in config)
  ) {
    return "divider";
  }
  if ("label" in config && "url" in config && !("items" in config))
    return "button";
  if ("items" in config && Array.isArray(config.items)) {
    const first = config.items[0];
    if (first && typeof first === "object" && first !== null) {
      const item = first as Record<string, unknown>;
      if ("question" in item) return "faq";
      if ("value" in item) return "stats";
      if ("label" in item && "url" in item) return "buttonGroup";
      if ("title" in item && "url" in item) return "linkGroup";
      if ("platform" in item) return "social";
    }
  }
  if ("collectName" in config || "collectPhone" in config) return "contact";
  if ("title" in config && "buttonLabel" in config) {
    if ("message" in config || "url" in config) return "banner";
    return "newsletter";
  }
  if ("platform" in config && "url" in config) return "link";
  return null;
}

function normalizeSocialItem(
  item: Record<string, unknown>,
): Record<string, unknown> | null {
  const platform =
    typeof item.platform === "string" ? item.platform : undefined;
  if (!platform || !isPresetPlatform(platform)) return null;

  if (typeof item.username === "string" && item.username.trim()) {
    return { platform, username: item.username.trim() };
  }

  if (typeof item.url === "string" && item.url.trim()) {
    const username = getPlatform(platform).parseUsername(item.url.trim());
    if (username) return { platform, username };
  }

  for (const preset of PRESET_PLATFORMS) {
    if (typeof item.url !== "string") continue;
    const username = preset.parseUsername(item.url.trim());
    if (username) return { platform: preset.id, username };
  }

  return null;
}

function normalizeSocialConfig(
  config: Record<string, unknown>,
): Record<string, unknown> {
  if (!Array.isArray(config.items)) return config;

  const items = config.items
    .map((item) => {
      if (typeof item !== "object" || item === null) return null;
      return normalizeSocialItem(item as Record<string, unknown>);
    })
    .filter((item): item is Record<string, unknown> => item !== null);

  return { ...config, items };
}

function normalizeBlockConfig(
  type: string,
  config: Record<string, unknown>,
): Record<string, unknown> {
  if (type === "social") return normalizeSocialConfig(config);
  return config;
}

function normalizeBlockShape(block: unknown): unknown {
  if (typeof block !== "object" || block === null || Array.isArray(block)) {
    return block;
  }

  const raw = block as Record<string, unknown>;

  if (
    typeof raw.type === "string" &&
    raw.config !== undefined &&
    typeof raw.config === "object" &&
    raw.config !== null &&
    !Array.isArray(raw.config)
  ) {
    return {
      ...raw,
      config: normalizeBlockConfig(
        raw.type,
        raw.config as Record<string, unknown>,
      ),
    };
  }

  const enabled = raw.enabled;
  const explicitType = typeof raw.type === "string" ? raw.type : undefined;
  const configFields = { ...raw };
  delete configFields.type;
  delete configFields.enabled;
  delete configFields.config;

  if (explicitType) {
    return {
      type: explicitType,
      config: normalizeBlockConfig(explicitType, configFields),
      ...(enabled !== undefined ? { enabled } : {}),
    };
  }

  const inferredType = inferBlockType(configFields);
  if (inferredType && AI_ENHANCE_BLOCK_TYPES.includes(inferredType as never)) {
    return {
      type: inferredType,
      config: normalizeBlockConfig(inferredType, configFields),
      ...(enabled !== undefined ? { enabled } : {}),
    };
  }

  return block;
}

export function coercePageEnhancementPayload(parsed: unknown): unknown {
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return parsed;
  }

  const raw = parsed as Record<string, unknown>;
  const blocks = Array.isArray(raw.blocks)
    ? raw.blocks.map(normalizeBlockShape)
    : [];

  return {
    bio: clampString(raw.bio, 180),
    blocks,
  };
}
