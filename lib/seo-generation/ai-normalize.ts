import { sanitizePublicUrl } from "@/lib/links/url";

function clampString(value: unknown, max: number): string | null {
  if (value == null) return null;
  const text = String(value).trim();
  if (!text) return null;
  return text.length > max ? text.slice(0, max) : text;
}

function coerceBoolean(value: unknown, fallback: boolean): boolean {
  if (typeof value === "boolean") return value;
  if (value === "true" || value === 1 || value === "1") return true;
  if (value === "false" || value === 0 || value === "0") return false;
  return fallback;
}

function coerceEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  if (typeof value === "string" && allowed.includes(value as T)) {
    return value as T;
  }
  return fallback;
}

function coerceNullableUrl(value: unknown): string | null {
  if (value == null) return null;
  const text = String(value).trim();
  if (!text || text.toLowerCase() === "null") return null;
  const clipped = text.length > 500 ? text.slice(0, 500) : text;
  return sanitizePublicUrl(clipped);
}

function coerceThemeColor(value: unknown): string | null {
  if (value == null) return null;
  let text = String(value).trim();
  if (!text || text.toLowerCase() === "null") return null;

  if (/^rgb/i.test(text)) {
    const match = text.match(/\d+/g);
    if (match && match.length >= 3) {
      const [r, g, b] = match.slice(0, 3).map((part) => Number(part));
      text = `#${[r, g, b].map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
    }
  }

  if (!text.startsWith("#")) text = `#${text}`;
  text = text.slice(0, 7);
  return /^#[0-9a-fA-F]{6}$/.test(text) ? text.toUpperCase() : null;
}

function coerceTwitterSite(value: unknown): string | null {
  const text = clampString(
    typeof value === "string" ? value.replace(/^@/, "") : value,
    15,
  );
  if (!text) return null;
  return /^[A-Za-z0-9_]{1,15}$/.test(text) ? text : null;
}

export function coerceSeoAiPayload(parsed: unknown): unknown {
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return parsed;
  }

  const raw = parsed as Record<string, unknown>;

  return {
    seoTitle: clampString(raw.seoTitle, 70),
    seoDescription: clampString(raw.seoDescription, 320),
    seoKeywords: clampString(raw.seoKeywords, 500),
    seoCanonicalUrl: coerceNullableUrl(raw.seoCanonicalUrl),
    seoRobotsNoIndex: coerceBoolean(raw.seoRobotsNoIndex, false),
    seoRobotsNoFollow: coerceBoolean(raw.seoRobotsNoFollow, false),
    ogTitle: clampString(raw.ogTitle, 95),
    ogDescription: clampString(raw.ogDescription, 300),
    ogImageUrl: coerceNullableUrl(raw.ogImageUrl),
    ogType: coerceEnum(raw.ogType, ["website", "profile", "article"] as const, "profile"),
    ogLocale: clampString(raw.ogLocale, 16) ?? "en_US",
    twitterCard: coerceEnum(
      raw.twitterCard,
      ["summary", "summary_large_image"] as const,
      "summary_large_image",
    ),
    twitterTitle: clampString(raw.twitterTitle, 70),
    twitterDescription: clampString(raw.twitterDescription, 200),
    twitterImageUrl: coerceNullableUrl(raw.twitterImageUrl),
    twitterSite: coerceTwitterSite(raw.twitterSite),
    faviconUrl: coerceNullableUrl(raw.faviconUrl),
    themeColor: coerceThemeColor(raw.themeColor),
  };
}
