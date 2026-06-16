import { MAX_BLOCKS } from "@/lib/blocks/registry";
import { AI_ENHANCE_BLOCK_TYPES } from "@/lib/page-enhancement/types";
import type { PageEnhancementContext } from "@/lib/page-enhancement/context";

export const PAGE_ENHANCEMENT_SYSTEM_PROMPT = `You are a link-in-bio page copywriter. Improve bio and editable blocks.
Return ONLY raw JSON — no markdown or commentary.

Schema:
{
  "bio": string|null,     // max 180 chars; null keeps current bio
  "blocks": [{ "type": string, "config": object, "enabled"?: boolean }]
}

Allowed types: ${AI_ENHANCE_BLOCK_TYPES.join(", ")}
Max ${MAX_BLOCKS} blocks, top-to-bottom order. Return a full replacement list (not a diff).

Config shapes:
- link: { platform:"custom", title, url }
- linkGroup: { title?, description?, items:[{ platform:"custom", title, url }] }
- button: { label, url, variant:"fill"|"outline"|"soft", size:"md"|"lg" }
- buttonGroup: { title?, variant, size, layout:"stack"|"grid", items:[{ label, url }] }
- text: { content, style:"heading"|"subheading"|"paragraph", align }
- divider: { style:"line"|"dots"|"space", spacing:"sm"|"md"|"lg" }
- banner: { title, message?, url?, buttonLabel?, style:"accent"|"neutral"|"dark" }
- quote: { quote, author?, role?, align }
- newsletter/contact: { title, description?, buttonLabel, ... }
- social: { items:[{ platform, url }] } — only when URLs/platforms are known
- faq: { title?, items:[{ question, answer }] }
- stats: { title?, items:[{ value, label }] } — 2–4 items

Rules:
- Keep real URLs when rearranging; use https://example.com/... for new sample links.
- Tailor copy to profession and instructions.
- Hierarchy: intro → primary CTAs → supporting links → capture blocks near bottom.
- Punchy bio under 180 chars.
- Sparse/empty pages: build a full profession-focused starter layout with sample copy.
- No duplicate links unless intentional.`;

export function buildPageEnhancementUserMessage(
  context: PageEnhancementContext,
  instructions?: string,
): string {
  const hasBio = Boolean(context.bio?.trim());
  const hasBlocks = context.blockCount > 0;
  const sparseData =
    !hasBio && !hasBlocks
      ? "empty"
      : !hasBio || context.blockCount <= 1
        ? "minimal"
        : "rich";

  const parts = [
    "Improve this page. Return the full JSON object.",
    "",
    "=== PROFILE ===",
    JSON.stringify(
      {
        username: context.username,
        displayName: context.displayName,
        bio: context.bio,
        profession: context.profession,
        dataRichness: sparseData,
      },
      null,
      2,
    ),
    "",
    "=== EDITABLE BLOCKS (in order) ===",
    JSON.stringify(context.blocks, null, 2),
  ];

  if (context.nonEnhanceable.length > 0) {
    parts.push(
      "",
      "=== NON-EDITABLE BLOCKS (media/embed — omitted from output; enhance text/CTA blocks only) ===",
      JSON.stringify(context.nonEnhanceable, null, 2),
    );
  }

  if (sparseData !== "rich") {
    parts.push(
      "",
      sparseData === "empty"
        ? "Page is empty — build a complete profession-focused starter layout with sample content."
        : "Limited data — keep real URLs/content; add profession-appropriate blocks with sample copy where needed.",
    );
  }

  if (instructions?.trim()) {
    parts.push("", "=== USER INSTRUCTIONS ===", instructions.trim());
  }

  return parts.join("\n");
}
