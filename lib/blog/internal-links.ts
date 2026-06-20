const BLOG_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function parseBlogPostSlugFromHref(href: string): string | null {
  const trimmed = href.trim();
  if (!trimmed) return null;

  const relativeMatch = trimmed.match(/^\/blog\/([^/?#)]+)\/?(?:#.*)?$/);
  if (relativeMatch) {
    const slug = relativeMatch[1].toLowerCase();
    return BLOG_SLUG_PATTERN.test(slug) ? slug : null;
  }

  if (!/^https?:\/\//i.test(trimmed)) return null;

  try {
    const url = new URL(trimmed);
    const absoluteMatch = url.pathname.match(/^\/blog\/([^/?#)]+)\/?$/);
    if (!absoluteMatch) return null;
    const slug = absoluteMatch[1].toLowerCase();
    return BLOG_SLUG_PATTERN.test(slug) ? slug : null;
  } catch {
    return null;
  }
}

export function sanitizeBlogInternalLinks(
  content: string,
  allowedSlugs: ReadonlySet<string>,
  options?: { excludeSlug?: string },
): string {
  const excludeSlug = options?.excludeSlug?.toLowerCase();

  return content.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    (match, anchor: string, href: string) => {
      const slug = parseBlogPostSlugFromHref(href);
      if (!slug) return match;

      if (excludeSlug && slug === excludeSlug) return anchor;
      if (allowedSlugs.has(slug)) return match;

      return anchor;
    },
  );
}

export function countBlogInternalLinks(content: string): number {
  let count = 0;

  for (const match of content.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
    if (parseBlogPostSlugFromHref(match[2])) count += 1;
  }

  return count;
}
