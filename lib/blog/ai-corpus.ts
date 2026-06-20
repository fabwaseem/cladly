export type CompactBlogPostRecord = {
  slug: string;
  title: string;
  category: string;
  tags: string[];
  featured: boolean;
  readingTime: number | null;
  description: string;
  outline: string[];
  excerpt: string;
  wordCount: number;
};

export type BlogCorpusSnapshot = {
  version: 1;
  site: string;
  styleRules: string[];
  categories: { name: string; slug: string; count: number }[];
  tags: { name: string; slug: string; count: number }[];
  posts: CompactBlogPostRecord[];
};

const STYLE_RULES = [
  "voice:clear,confident,actionable;audience=everyone;presence=link-in-bio,growth,discovery",
  "format:gfm-md;components:none;no-jsx;no-BlogCta",
  "structure:h2=sections,h3=subsections;intro=search-intent-first-paragraph",
  "links:internal=0-6/allowlist-only;format=[anchor](/blog/slug);never-invent-slugs",
  "length:1400-2400w;desc:150-160c-with-cta;author:Cladly Team",
  "seo:primary-kw-in-title+h2+first-100w;semantic-related-terms;no-keyword-stuffing",
  "taxonomy:derive-category+tags-from-content;reuse-existing-only-when-strong-fit",
] as const;

function stripMarkdown(text: string) {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]+`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_~>|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractOutline(content: string, limit = 12) {
  const outline: string[] = [];

  for (const match of content.matchAll(/^(#{2,3})\s+(.+)$/gm)) {
    const level = match[1].length;
    const text = match[2].trim();
    outline.push(`${level === 2 ? "h2" : "h3"}:${text}`);
    if (outline.length >= limit) break;
  }

  return outline;
}

export function countWords(content: string) {
  const plain = stripMarkdown(content);
  if (!plain) return 0;
  return plain.split(/\s+/).length;
}

export function buildCompactExcerpt(content: string, maxLength = 140) {
  const plain = stripMarkdown(content);
  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength - 1).trim()}…`;
}

export function serializeCorpusToEmbeddingLines(corpus: BlogCorpusSnapshot) {
  const lines: string[] = [
    "@corpus v1",
    `@site ${corpus.site}`,
    `@style ${corpus.styleRules.join("|")}`,
    `@cats ${corpus.categories.map((c) => `${c.slug}:${c.count}`).join(",")}`,
    `@tags ${corpus.tags
      .slice(0, 40)
      .map((t) => t.slug)
      .join(",")}`,
  ];

  for (const post of corpus.posts) {
    lines.push(
      [
        "p",
        post.slug,
        post.category,
        post.tags.join("+") || "-",
        post.featured ? "feat" : "-",
        post.readingTime ? `${post.readingTime}m` : "-",
        `${post.wordCount}w`,
        post.title.replace(/\|/g, "/"),
        post.description.replace(/\|/g, "/"),
        post.outline.join(";") || "-",
        post.excerpt.replace(/\|/g, "/"),
      ].join("|"),
    );
  }

  return lines.join("\n");
}

/** Compact index of existing posts the model may backlink to (slug is authoritative). */
export function buildInternalLinkTargets(
  posts: CompactBlogPostRecord[],
  excludeSlug?: string,
) {
  const eligible = posts.filter((post) => post.slug !== excludeSlug);
  if (eligible.length === 0) {
    return "";
  }

  return eligible
    .map(
      (post) =>
        `${post.slug} :: ${post.title} :: ${post.category} :: ${post.tags.slice(0, 4).join(", ") || "general"}`,
    )
    .join("\n");
}

export function buildBlogCorpusSnapshot(input: {
  site: string;
  categories: { name: string; slug: string; count: number }[];
  tags: { name: string; slug: string; count: number }[];
  posts: Array<{
    slug: string;
    title: string;
    description: string;
    content: string;
    featured: boolean;
    readingTime: number | null;
    categoryName: string;
    tagNames: string[];
  }>;
}): BlogCorpusSnapshot {
  return {
    version: 1,
    site: input.site,
    styleRules: [...STYLE_RULES],
    categories: input.categories,
    tags: input.tags,
    posts: input.posts.map((post) => ({
      slug: post.slug,
      title: post.title,
      category: post.categoryName,
      tags: post.tagNames,
      featured: post.featured,
      readingTime: post.readingTime,
      description: post.description,
      outline: extractOutline(post.content),
      excerpt: buildCompactExcerpt(post.content),
      wordCount: countWords(post.content),
    })),
  };
}
