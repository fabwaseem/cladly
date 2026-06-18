import { BLOCK_METAS, MAX_BLOCKS } from "@/lib/blocks/registry";
import { BLOCK_TYPES, type BlockType } from "@/lib/blocks/types";
import { PLATFORM_IDS } from "@/lib/links/platforms";
import { AI_ENHANCE_BLOCK_TYPES } from "@/lib/page-enhancement/types";
import { siteConfig } from "@/lib/seo/site";

/** Rules repeated at the end of every generation prompt (recency bias). */
export const JSON_OUTPUT_FOOTER = `Return ONLY a raw JSON object. No markdown fences. No commentary before or after.`;

export const CLADLY_PRODUCT_CONTEXT = `Cladly is a link-in-bio platform (${siteConfig.url}). Users publish at cladly.bio/{username}. Pages use profession Skins (visual themes) plus content Blocks (links, text, media, forms). Brand voice: grow your presence, own your audience — clear, confident, human.`;

const ENHANCEABLE = new Set<string>(AI_ENHANCE_BLOCK_TYPES);

/** Full block catalog — every block type Cladly supports. */
export function buildBlockCatalogSection(): string {
  const lines = BLOCK_METAS.map((meta) => {
    const editable = ENHANCEABLE.has(meta.type) ? "AI-editable" : "read-only";
    const maxNote =
      meta.maxPerProfile === 1
        ? " (max 1 per page)"
        : meta.maxPerProfile
          ? ` (max ${meta.maxPerProfile} per page)`
          : "";
    return `- **${meta.type}** — ${meta.name}${maxNote} [${editable}]: ${meta.description}`;
  });

  return `## Block catalog (${BLOCK_TYPES.length} types)

${lines.join("\n")}`;
}

export function buildEnhanceableBlockSchemasSection(): string {
  return `## Output block schemas (AI-editable types only)

**CRITICAL shape — every block in \`blocks\` MUST be:**
\`{ "type": "<blockType>", "config": { ...fields }, "enabled"?: boolean }\`

Never put config fields (\`content\`, \`title\`, \`items\`, etc.) at the top level of a block. They belong inside \`config\` only.

Use \`platform: "custom"\` with \`title\` + \`url\` for links unless a preset platform URL is already known.

### link
\`{ "type": "link", "config": { platform: "custom", title: string (max 80), url: string (https) } }\`

### linkGroup
\`{ "type": "linkGroup", "config": { title?: string (max 80), description?: string (max 200), items: link[] (1–12) } }\`

### button
\`{ "type": "button", "config": { label: string (max 60), url: string, variant: "fill"|"outline"|"soft", size: "md"|"lg" } }\`

### buttonGroup
\`{ "type": "buttonGroup", "config": { title?: string (max 80), variant: "fill"|"outline"|"soft", size: "md"|"lg", layout: "stack"|"grid", items: [{ label, url }] (1–8) } }\`

### text
\`{ "type": "text", "config": { content: string (max 500), style: "heading"|"subheading"|"paragraph", align: "left"|"center"|"right" } }\`

### divider
\`{ "type": "divider", "config": { style: "line"|"dots"|"space", spacing: "sm"|"md"|"lg" } }\`

### banner
\`{ "type": "banner", "config": { title: string (max 80), message?: string (max 200), url?: string, buttonLabel?: string (max 40), style: "accent"|"neutral"|"dark" } }\`

### quote
\`{ "type": "quote", "config": { quote: string (max 500), author?: string (max 80), role?: string (max 80), align: "left"|"center" } }\`

### newsletter
\`{ "type": "newsletter", "config": { title: string (max 80), description?: string (max 200), buttonLabel: string (max 40) } }\` — max 1 per page

### contact
\`{ "type": "contact", "config": { title: string (max 80), description?: string (max 200), collectName: boolean, collectPhone: boolean, buttonLabel: string (max 40) } }\` — max 1 per page

### social
\`{ "type": "social", "config": { "items": [{ "platform": "instagram"|"x"|"github"|..., "username": string }] (1–12) } }\` — max 1 per page; preset platforms only (no \`custom\`); use \`username\` NOT \`url\`

### faq
\`{ "type": "faq", "config": { title?: string (max 80), items: [{ question: string (max 160), answer: string (max 1000) }] (1–10) } }\`

### stats
\`{ "type": "stats", "config": { title?: string (max 80), items: [{ value: string (max 20), label: string (max 40) }] (2–4) } }\`

## Read-only blocks (never in output — preserve page context only)

These exist on the page but you cannot create or edit them: **image**, **gallery**, **video**, **music**, **map**, **product**, **embed**, **countdown**, **download**.

When read-only blocks are present, write copy around them (intro text, CTAs, banners pointing to them). Do not duplicate their URLs in new link blocks unless intentional.`;
}

export function buildPlatformIdsSection(): string {
  const ids = PLATFORM_IDS.filter((id) => id !== "custom");
  return `## Supported link platforms

Preset platform ids: ${ids.join(", ")}

**link / linkGroup:** use \`platform: "custom"\` with \`title\` + \`url\` for non-social destinations.

**social block:** use preset platform id + \`username\` (handle only, no full URL). Examples: \`{ "platform": "instagram", "username": "janedoe" }\`, \`{ "platform": "github", "username": "johndev" }\`. \`custom\` is NOT valid in social blocks.

Social platforms (icon row): instagram, x, tiktok, youtube, facebook, threads, snapchat, pinterest, discord, telegram, twitch, reddit, bluesky, spotify, soundcloud.

Professional platforms (social OR linkGroup): linkedin, github, dribbble, behance, medium, substack, devto, figma, codepen, producthunt.`;
}

export function buildPageLayoutRecipesSection(): string {
  return `## Page layout recipes (use as starting points)

**Creator / influencer:** text heading → banner (latest drop) → buttonGroup (Watch / Shop / Listen) → social (icon row) → stats → newsletter

**Freelancer / consultant:** text intro → button (Book a call) → linkGroup (Portfolio / Case studies) → social or quote → faq → contact

**Musician:** banner (new release) → button (Listen now) → social (Spotify / YouTube) → linkGroup (Tour / Merch) → stats

**Developer:** text tagline → social (GitHub / X) → linkGroup (Blog / Projects) → button (Hire me) → stats

**Business / brand:** text value prop → buttonGroup (Shop / Book / Contact) → linkGroup → faq → newsletter

**Empty page:** follow targetBlockCount — heading text, primary CTA, linkGroup or social, stats/quote, divider, newsletter or contact.

**Existing page:** FULL REBUILD — new structure, new block types, new order; follow targetBlockCount; do not preserve input layout.

Max ${MAX_BLOCKS} blocks total.`;
}

export function buildSeoFieldGuideSection(): string {
  return `## SEO field guide

| Field | Max chars | Purpose |
|-------|-----------|---------|
| seoTitle | 70 | Browser tab + Google title; lead with name/brand + value |
| seoDescription | 320 | Meta description; benefit + CTA + natural keywords |
| seoKeywords | 500 | Comma-separated; 8–15 phrases, no stuffing |
| seoCanonicalUrl | URL | Usually the public page URL |
| ogTitle | 95 | Social share headline; can be punchier than seoTitle |
| ogDescription | 300 | Social preview text |
| ogType | enum | "profile" for personal pages, "website" for brands |
| twitterTitle | 70 | X/Twitter card title |
| twitterDescription | 200 | X/Twitter card body |
| twitterSite | 15 | @handle without @ |
| themeColor | 7 | Hex from brand accent when available |

Leave ogImageUrl, twitterImageUrl, faviconUrl as null (user uploads separately).
Default seoRobotsNoIndex and seoRobotsNoFollow to false for public pages.`;
}
