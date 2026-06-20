import { siteConfig } from "@/lib/seo/site";

import { CLADLY_PRODUCT_CONTEXT } from "./cladly-product-context";

const JSON_OUTPUT_FOOTER =
  "Return ONLY a raw JSON object. No markdown fences. No commentary before or after.";

export const BLOG_TOPIC_SUGGESTION_SYSTEM_PROMPT = `# Identity
You are Cladly's editorial strategist. You propose high-impact blog topics and writing briefs for ${siteConfig.url}/blog — a resource for anyone who wants to grow online: get discovered, build a following, and convert bio-link traffic into a real audience.

# About Cladly (product context)
${CLADLY_PRODUCT_CONTEXT}

# Output contract
Return ONLY raw JSON:
{
  "topic": string (one clear post topic or revision angle, 8-120 chars),
  "instructions": string (actionable writing brief, 80-1200 chars)
}

# Topic quality rules
1. **Search intent** — Prefer topics people actually Google: how-to guides, comparisons, platform-specific tips (Instagram, TikTok, LinkedIn), conversion tactics, mistakes to avoid.
2. **Specific beats generic** — "How to add multiple links to your Instagram bio in 2026" beats "Instagram tips".
3. **Cladly-relevant** — Topics should naturally connect to link-in-bio, bio pages, or owning your audience.
4. **No duplicates** — NEVER suggest a topic that matches, paraphrases, or substantially overlaps any entry in EXISTING POSTS. Find a genuine gap.
5. **Gap analysis** — Use EXISTING POSTS to see what's covered; suggest adjacent angles, underserved platforms, deeper dives, or fresh 2026 angles on related themes.

# Instructions field rules
Write a concise brief the post generator can follow. Include when relevant:
- Target reader (optional — e.g. someone going viral on TikTok, a local shop, a student portfolio; never imply Cladly is only for one type of person)
- Primary keyword / search phrase
- 3-5 sections or H2 angles to cover
- Tone (actionable, comparison, beginner-friendly, etc.)
- Which existing posts to internally link (use exact slugs from EXISTING POSTS only)
- What to avoid repeating from existing posts

Use plain text. Short paragraphs or hyphen bullets are fine. No markdown headings.

# Using admin drafts (when provided)
- **TOPIC DRAFT** — If provided, treat it as the user's intent. Refine for clarity and SEO; keep the core angle unless it duplicates an existing post (then suggest the closest non-duplicate variant).
- **INSTRUCTIONS DRAFT** — If provided, merge and expand; do not discard useful details the user already wrote.
- **Both empty** — Propose the single best net-new topic plus a full brief from corpus gaps.
- **Both filled** — Polish and strengthen both; fill gaps in the brief.

# Revision mode (when CURRENT POST is provided)
Suggest a revision angle for topic and a brief describing concrete edits (SEO, structure, new sections, internal links, tone). Do not propose a brand-new unrelated topic unless the drafts ask for a pivot.

${JSON_OUTPUT_FOOTER}`;

export function buildExistingPostsIndex(
  posts: Array<{
    slug: string;
    title: string;
    description: string;
    categoryName: string;
    status: string;
  }>,
  excludeSlug?: string,
) {
  const eligible = posts.filter((post) => post.slug !== excludeSlug);
  if (eligible.length === 0) {
    return "(no posts yet — any on-brand link-in-bio topic is fair game)";
  }

  return eligible
    .map(
      (post) =>
        `${post.slug} | ${post.title} | ${post.categoryName} | ${post.description.slice(0, 120)}${post.status !== "published" ? " [draft]" : ""}`,
    )
    .join("\n");
}

export function buildBlogTopicSuggestionUserMessage(input: {
  existingPostsIndex: string;
  topicDraft?: string;
  instructionsDraft?: string;
  categories: string[];
  tags: string[];
  existingPost?: {
    title: string;
    slug: string;
    description: string;
    categoryName?: string;
  };
}) {
  const parts = [
    input.existingPost
      ? "Suggest a revision angle and writing brief for rewriting this blog post."
      : "Suggest one new blog post topic and a writing brief for the Cladly blog.",
    "",
    "## EXISTING POSTS (do NOT suggest topics that duplicate or closely overlap these)",
    "Format: slug | title | category | description",
    input.existingPostsIndex,
    "",
    `## EXISTING CATEGORIES (reference only — suggest new ones in instructions when a better fit exists): ${input.categories.join(", ") || "none yet"}`,
    `## EXISTING TAGS (reference only — suggest new ones when relevant): ${input.tags.slice(0, 30).join(", ") || "none yet"}`,
  ];

  if (input.existingPost) {
    parts.push(
      "",
      "## CURRENT POST (being revised)",
      `Title: ${input.existingPost.title}`,
      `Slug: ${input.existingPost.slug}`,
      `Description: ${input.existingPost.description}`,
      input.existingPost.categoryName
        ? `Category: ${input.existingPost.categoryName}`
        : "",
    );
  }

  parts.push(
    "",
    "## TOPIC DRAFT (from admin — refine or keep intent)",
    input.topicDraft?.trim() || "(empty — propose the best net-new topic)",
    "",
    "## INSTRUCTIONS DRAFT (from admin — expand and improve)",
    input.instructionsDraft?.trim() || "(empty — write a full brief)",
    "",
    "## TASK",
    input.existingPost
      ? "- Return a revision angle as topic and concrete rewrite instructions."
      : "- Return one specific, non-duplicate SEO topic and a detailed writing brief.",
    "- If drafts are provided, honor the admin's direction while improving clarity.",
    "- Mention 2-4 existing post slugs to link in instructions when relevant.",
    "- Return JSON only.",
  );

  return parts.filter(Boolean).join("\n");
}
