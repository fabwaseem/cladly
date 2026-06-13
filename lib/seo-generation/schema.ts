import { z } from "zod";

import { sanitizePublicUrl } from "@/lib/links/url";

export const seoGenerateRequestSchema = z.object({
  profileId: z.string().min(1),
  instructions: z.string().trim().max(800).optional(),
});

const nullableText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((value) => value ?? null);

const nullableUrl = z
  .string()
  .trim()
  .max(500)
  .nullish()
  .transform((value) => value ?? null);

export const seoGenerationAiResponseSchema = z.object({
  seoTitle: nullableText(70),
  seoDescription: nullableText(320),
  seoKeywords: nullableText(500),
  seoCanonicalUrl: nullableUrl,
  seoRobotsNoIndex: z.boolean().optional().default(false),
  seoRobotsNoFollow: z.boolean().optional().default(false),
  ogTitle: nullableText(95),
  ogDescription: nullableText(300),
  ogImageUrl: nullableUrl,
  ogType: z.enum(["website", "profile", "article"]).optional().default("profile"),
  ogLocale: nullableText(16),
  twitterCard: z
    .enum(["summary", "summary_large_image"])
    .optional()
    .default("summary_large_image"),
  twitterTitle: nullableText(70),
  twitterDescription: nullableText(200),
  twitterImageUrl: nullableUrl,
  twitterSite: nullableText(16),
  faviconUrl: nullableUrl,
  themeColor: nullableText(7),
});

function emptyToNull(value: string | null | undefined): string | null {
  if (value == null) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeHexColor(value: string | null | undefined): string | null {
  const trimmed = emptyToNull(value ?? null);
  if (!trimmed) return null;
  const hex = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
  return /^#[0-9a-fA-F]{6}$/.test(hex) ? hex.toUpperCase() : null;
}

function normalizeTwitterSite(value: string | null | undefined): string | null {
  const trimmed = emptyToNull(value ?? null)?.replace(/^@/, "") ?? null;
  if (!trimmed) return null;
  return /^[A-Za-z0-9_]{1,15}$/.test(trimmed) ? trimmed : null;
}

function normalizeOptionalUrl(value: string | null | undefined): string | null {
  return sanitizePublicUrl(value);
}

export function normalizeSeoGeneration(
  raw: z.infer<typeof seoGenerationAiResponseSchema>,
) {
  return {
    seoTitle: emptyToNull(raw.seoTitle),
    seoDescription: emptyToNull(raw.seoDescription),
    seoKeywords: emptyToNull(raw.seoKeywords),
    seoCanonicalUrl: normalizeOptionalUrl(raw.seoCanonicalUrl),
    seoRobotsNoIndex: raw.seoRobotsNoIndex ?? false,
    seoRobotsNoFollow: raw.seoRobotsNoFollow ?? false,
    ogTitle: emptyToNull(raw.ogTitle),
    ogDescription: emptyToNull(raw.ogDescription),
    ogImageUrl: normalizeOptionalUrl(raw.ogImageUrl),
    ogType: raw.ogType ?? "profile",
    ogLocale: emptyToNull(raw.ogLocale) ?? "en_US",
    twitterCard: raw.twitterCard ?? "summary_large_image",
    twitterTitle: emptyToNull(raw.twitterTitle),
    twitterDescription: emptyToNull(raw.twitterDescription),
    twitterImageUrl: normalizeOptionalUrl(raw.twitterImageUrl),
    twitterSite: normalizeTwitterSite(raw.twitterSite),
    faviconUrl: normalizeOptionalUrl(raw.faviconUrl),
    themeColor: normalizeHexColor(raw.themeColor),
  };
}
