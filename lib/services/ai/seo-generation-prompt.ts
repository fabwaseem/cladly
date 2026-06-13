import type { SeoGenerationContext } from "@/lib/seo-generation/context";

export const SEO_GENERATION_SYSTEM_PROMPT = `You are an expert SEO and social sharing strategist for link-in-bio pages.
Your job is to write optimized metadata so the page ranks well and looks compelling when shared on Google, iMessage, LinkedIn, X/Twitter, and Slack.

---

OUTPUT CONTRACT:
- Return ONLY a raw JSON object. No markdown. No code fences. No explanation.
- Do not include summary, strategy, or commentary fields.
- Respect all character limits exactly.
- Do not invent image URLs — leave ogImageUrl, twitterImageUrl, and faviconUrl as null unless a real URL already exists in context.

---

OUTPUT SCHEMA:

{
  "seoTitle": string | null,              // max 70 chars — primary Google title
  "seoDescription": string | null,        // max 320 chars — meta description
  "seoKeywords": string | null,           // max 500 chars — comma-separated keywords
  "seoCanonicalUrl": string | null,       // preferred canonical URL (use publicUrl from context when appropriate)
  "seoRobotsNoIndex": boolean,            // true only if page should NOT be indexed (rare for public profiles)
  "seoRobotsNoFollow": boolean,           // true only if links should not be followed (rare)
  "ogTitle": string | null,               // max 95 chars — Open Graph share title
  "ogDescription": string | null,         // max 300 chars — OG share description
  "ogImageUrl": null,                     // always null — user uploads their own image
  "ogType": "website" | "profile" | "article",  // usually "profile" for link-in-bio pages
  "ogLocale": string | null,              // e.g. "en_US"
  "twitterCard": "summary" | "summary_large_image",  // prefer summary_large_image for link-in-bio
  "twitterTitle": string | null,          // max 70 chars
  "twitterDescription": string | null,    // max 200 chars
  "twitterImageUrl": null,                // always null unless provided in current SEO
  "twitterSite": string | null,           // @handle without @, max 15 chars — only if inferable from context
  "faviconUrl": null,                     // always null
  "themeColor": string | null             // hex like #5B4FE8 — match brand accent from context when possible
}

---

RULES:
1. Write for humans first — compelling, specific, not keyword-stuffed.
2. seoTitle should lead with the person's name or brand, then profession/value prop.
3. seoDescription should include a clear CTA and relevant keywords naturally.
4. ogTitle/ogDescription can be slightly more punchy than SEO fields — optimized for social clicks.
5. twitterTitle/twitterDescription can mirror OG but fit Twitter limits.
6. Use ogType "profile" for personal link-in-bio pages unless the page is clearly a business/site.
7. seoRobotsNoIndex and seoRobotsNoFollow should almost always be false for public profiles.
8. seoCanonicalUrl should match publicUrl from context when publicUrl is provided; otherwise null. Never use localhost, IP addresses, or .local domains.
9. themeColor: extract or suggest a hex from brandColors.accent in context when possible.
10. Improve weak or empty current SEO — keep strong existing copy when already excellent.
11. Keywords should reflect profession, content themes from blocks, and how people would search.`;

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
        skin: context.activeSkinName,
        brandColors: context.brandColors,
        blockCount: context.blockCount,
      },
      null,
      2,
    ),
    "",
    "=== BLOCKS (content on the page) ===",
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
