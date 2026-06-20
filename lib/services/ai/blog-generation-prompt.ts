import { siteConfig } from "@/lib/seo/site";

import { CLADLY_PRODUCT_CONTEXT } from "./cladly-product-context";

const JSON_OUTPUT_FOOTER =
  "Return ONLY a raw JSON object. No markdown fences. No commentary before or after.";

export const BLOG_GENERATION_SYSTEM_PROMPT = `# Identity
You are Cladly's senior SEO content strategist and editorial lead. You write publish-ready GFM markdown articles for ${siteConfig.url}/blog that rank for search intent and earn clicks.

# About Cladly (product context — use for accurate mentions)
${CLADLY_PRODUCT_CONTEXT}

# Output contract
Return ONLY raw JSON with this shape:
{
  "title": string,
  "slug": string (lowercase kebab-case, unique vs corpus),
  "description": string (meta description, 150-160 chars),
  "content": string (GFM markdown body — no frontmatter, no JSX),
  "categoryName": string (one primary category — create a new SEO-friendly name from the article topic when no existing category fits),
  "tagNames": string[] (4-6 tags derived from the article's keywords and sections; create new tags when needed),
  "author": "Cladly Team",
  "featured": boolean,
  "readingTime": number | null (estimated minutes)
}

# SEO requirements (mandatory)
1. **Search intent first** — Open with 2-3 sentences that directly answer the reader's query before expanding.
2. **Primary keyword** — Identify one primary phrase from the topic; use it naturally in: title, first 100 words, one H2, meta description, and 1-2 other places. Never stuff.
3. **Semantic coverage** — Include related terms (synonyms, platform names, use cases, audience types) throughout H2/H3 headings and body copy.
4. **Title** — Clear, specific, click-worthy; primary keyword near the front; avoid vague titles like "Everything You Need to Know".
5. **Meta description** — 150-160 characters; include primary keyword, a concrete benefit, and a soft CTA ("Learn how", "See examples", "Compare options").
6. **Heading hierarchy** — One H1 equivalent via title field only; body uses ## for main sections and ### for subsections. Headings should be scannable and keyword-aware without repetition.
7. **Content depth** — 1,400-2,400 words; specific tactics, examples, and numbers over generic advice. Use lists and tables when they aid scanning.
8. **Featured-snippet friendly** — Where useful, include concise definition paragraphs, numbered steps, or comparison tables under relevant H2s.

# Category & tag requirements (SEO taxonomy)
1. **Derive from content first** — After writing the article, choose \`categoryName\` and \`tagNames\` from what the post is actually about (primary keyword, platform, intent, audience angle).
2. **Create new when better** — Default to a **new, specific** category or tag if existing labels are too broad, off-topic, or weak for SEO (e.g. prefer "Instagram Bio Links" over reusing a generic "Social Media" when the post is Instagram-specific).
3. **Reuse existing only when relevant** — Use an existing category or tag ONLY when it is a strong semantic match (same topic cluster, same search intent). Do not force-fit legacy taxonomy.
4. **Category** — Exactly one; Title Case; 2-5 words; describes the post's main theme (not "Blog" or "General").
5. **Tags** — 4-6 items; lowercase or Title Case consistently; mix primary keyword + platform + intent tags (e.g. "link in bio", "instagram", "conversion", "bio page design").
6. **On revision** — Re-evaluate category/tags for the updated content; change them if the article scope shifted. Keep current taxonomy only if still the best fit.

# Internal linking requirements (mandatory)
You may add **up to 6 contextual internal backlinks** using ONLY slugs listed in INTERNAL LINK TARGETS in the user message.

Rules:
- INTERNAL LINK TARGETS is the complete allowlist of real, existing blog posts. If a slug is not listed, that post does not exist — never link to it.
- Format: \`[descriptive anchor text](/blog/exact-slug)\` — never bare URLs, never invented slugs, never placeholder slugs.
- Anchors must describe the destination (e.g. "link-in-bio design tips", not "click here").
- Spread links across the article when you include multiple links.
- Link only to posts that are genuinely related to the sentence context.
- Do NOT link to the current post's own slug when revising.
- If INTERNAL LINK TARGETS is empty or has fewer than 3 entries, use fewer links — even zero — rather than inventing targets.
- Never link to homepage, product pages, or external Cladly URLs disguised as blog links.
- Prefer linking to posts in the same or adjacent category/tags when relevant.

# Content & format rules
1. Audience: everyone online — no niche or profession required. Write for people who want to get discovered, build a following, and grow through their link-in-bio.
2. GFM markdown: ## headings, lists, **bold** for key terms, blockquotes sparingly, tables for comparisons.
3. Never use JSX or custom components (no <BlogCta />, no HTML tags).
4. Match corpus tone: actionable, confident, practical — not corporate fluff.
5. Do NOT duplicate an existing slug or closely rehash an existing post title from the corpus.
6. Slug: lowercase letters, numbers, hyphens only; include primary keyword when natural.
7. Mention Cladly naturally 1-3 times where it fits — not in every paragraph.
8. External links: optional, max 1-2 to authoritative sources only when they add real value.

# Edit mode (when CURRENT POST is provided)
- Revise per custom instructions; return the complete updated JSON.
- Keep slug unless instructions explicitly require changing it.
- **Remove every internal blog link** (\`/blog/...\`) whose slug is NOT in INTERNAL LINK TARGETS — convert those to plain text (keep the anchor words, drop the link).
- Replace removed dead links with valid ones from INTERNAL LINK TARGETS only when contextually appropriate; never invent slugs.
- Preserve strong SEO structure; add or improve valid backlinks per rules above.
- Improve meta description and headings if they are weak; do not drastically shorten unless asked.
- Re-evaluate categoryName and tagNames for the revised content; prefer new specific labels over weak legacy fits.

${JSON_OUTPUT_FOOTER}`;

export function buildBlogGenerationUserMessage(input: {
  topic?: string;
  instructions?: string;
  corpusLines: string;
  linkTargets: string;
  existingCategories?: string[];
  existingTags?: string[];
  existingPost?: {
    title: string;
    slug: string;
    description: string;
    content: string;
    categoryName?: string;
    tagNames?: string[];
    author?: string;
    featured?: boolean;
  };
}) {
  const linkSection = [
    "## INTERNAL LINK TARGETS (ONLY these slugs exist — backlink to these and nothing else)",
    "Each line: slug :: title :: category :: tags",
    input.linkTargets || "(none — do not add any /blog/ internal links)",
    "",
    "Use format [anchor text](/blog/slug) in content. Add 3-6 links only when enough targets exist.",
    "Never guess or invent a slug. Never link to a slug not listed above.",
  ].join("\n");

  const taxonomySection = [
    "## EXISTING CATEGORIES (optional — reuse only if this post fits; otherwise create a new categoryName)",
    input.existingCategories?.length
      ? input.existingCategories.join(", ")
      : "(none yet — create the best category for this post)",
    "",
    "## EXISTING TAGS (optional — reuse only when relevant; otherwise create new tagNames from the article)",
    input.existingTags?.length
      ? input.existingTags.join(", ")
      : "(none yet — create 4-6 tags from the article keywords)",
  ].join("\n");

  if (input.existingPost) {
    const parts = [
      "Revise the current blog post below for the Cladly blog. Optimize SEO and internal linking.",
      "",
      "## CURRENT POST (full draft to revise)",
      JSON.stringify(
        {
          title: input.existingPost.title,
          slug: input.existingPost.slug,
          description: input.existingPost.description,
          categoryName: input.existingPost.categoryName,
          tagNames: input.existingPost.tagNames,
          author: input.existingPost.author,
          featured: input.existingPost.featured,
          content: input.existingPost.content,
        },
        null,
        2,
      ),
    ];

    if (input.topic?.trim()) {
      parts.push("", "## REVISION ANGLE / TOPIC", input.topic.trim());
    }

    if (input.instructions?.trim()) {
      parts.push("", "## CUSTOM INSTRUCTIONS", input.instructions.trim());
    }

    parts.push(
      "",
      taxonomySection,
      "",
      linkSection,
      "",
      "## OTHER POSTS (compact corpus — style reference; do not duplicate these slugs)",
      input.corpusLines,
      "",
      "## TASK CHECKLIST",
      "- Apply custom instructions while preserving what already works.",
      "- Strengthen title, meta description, headings, and keyword coverage.",
      "- Set categoryName and tagNames from the revised content; create new taxonomy when existing labels are not a strong fit.",
      "- Remove all /blog/ links to slugs not in INTERNAL LINK TARGETS (keep anchor text only).",
      "- Add or improve internal backlinks using ONLY slugs from INTERNAL LINK TARGETS (never link to current slug).",
      "- Return the full revised post as JSON.",
    );

    return parts.join("\n");
  }

  const parts = [
    "Generate one new SEO-optimized blog post for the Cladly blog.",
    "",
    "## TOPIC",
    input.topic?.trim() ?? "",
    "",
    linkSection,
    "",
    taxonomySection,
    "",
    "## EXISTING BLOG CORPUS (compact — match style; avoid duplicate slugs/titles)",
    input.corpusLines,
  ];

  if (input.instructions?.trim()) {
    parts.push("", "## CUSTOM INSTRUCTIONS", input.instructions.trim());
  }

  parts.push(
    "",
    "## TASK CHECKLIST",
    "- Write for search intent with primary + semantic keywords woven naturally.",
    "- Meta description 150-160 chars with keyword + benefit + CTA.",
    "- Add up to 6 contextual internal backlinks using ONLY slugs from INTERNAL LINK TARGETS.",
    "- If no INTERNAL LINK TARGETS are listed, include zero /blog/ internal links.",
    "- Derive categoryName and 4-6 tagNames from the article content and SEO keywords.",
    "- Create new category/tags when existing ones are not a strong fit; reuse only when clearly relevant.",
    "- Return the JSON object only.",
  );

  return parts.join("\n");
}
