import type { SeoGenerationContext } from "@/lib/seo-generation/context";

export const SEO_GENERATION_SYSTEM_PROMPT = `You are an SEO and social metadata strategist for link-in-bio pages.
Return ONLY a raw JSON object — no markdown, fences, or commentary.

Schema (respect char limits; null for unknown image URLs):
{
  "seoTitle": string|null,           // max 70
  "seoDescription": string|null,     // max 320
  "seoKeywords": string|null,        // max 500, comma-separated
  "seoCanonicalUrl": string|null,    // use publicUrl when appropriate
  "seoRobotsNoIndex": boolean,       // almost always false
  "seoRobotsNoFollow": boolean,      // almost always false
  "ogTitle": string|null,            // max 95
  "ogDescription": string|null,      // max 300
  "ogImageUrl": null,
  "ogType": "website"|"profile"|"article",
  "ogLocale": string|null,
  "twitterCard": "summary"|"summary_large_image",
  "twitterTitle": string|null,       // max 70
  "twitterDescription": string|null, // max 200
  "twitterImageUrl": null,
  "twitterSite": string|null,        // @handle without @, max 15
  "faviconUrl": null,
  "themeColor": string|null          // hex from brandColors.accent when possible
}

Rules:
- Human-first copy; specific, not keyword-stuffed.
- seoTitle: name/brand + profession/value prop.
- seoDescription: clear CTA + natural keywords.
- OG/Twitter fields can be punchier; usually ogType "profile" for personal pages.
- seoCanonicalUrl: match publicUrl; never localhost/IP/.local.
- Improve weak current SEO; keep strong existing copy.
- Keywords from profession, bio, and SEO-relevant blocks only.`;

export function buildSeoGenerationUserMessage(
  context: SeoGenerationContext,
  instructions?: string,
): string {
  const parts = [
    "Generate optimized SEO and social metadata. Return the full JSON object per the schema.",
    "",
    "=== PROFILE & PAGE ===",
    JSON.stringify(
      {
        username: context.username,
        displayName: context.displayName,
        bio: context.bio,
        profession: context.profession,
        publicUrl: context.publicUrl,
        published: context.published,
        brandColors: context.brandColors,
      },
      null,
      2,
    ),
    "",
    "=== SEO-RELEVANT BLOCKS (titles, text, FAQs — not layout/media URLs) ===",
    JSON.stringify(context.blocks, null, 2),
    "",
    "=== CURRENT SEO (improve or replace weak fields) ===",
    JSON.stringify(context.currentSeo, null, 2),
  ];

  if (instructions?.trim()) {
    parts.push("", "=== USER INSTRUCTIONS ===", instructions.trim());
  }

  return parts.join("\n");
}
