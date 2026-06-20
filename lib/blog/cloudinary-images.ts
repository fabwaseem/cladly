const BLOG_IMAGE_PATH = "/cladly/blog/";

export function isBlogCloudinaryUrl(url: string) {
  return url.includes(BLOG_IMAGE_PATH);
}

export function extractBlogImagePublicId(url: string): string | null {
  if (!isBlogCloudinaryUrl(url)) return null;

  try {
    const parsed = new URL(url);
    const marker = "/cladly/blog/";
    const index = parsed.pathname.indexOf(marker);
    if (index === -1) return null;

    const publicId = parsed.pathname
      .slice(index + 1)
      .replace(/\.[^/.]+$/, "");

    return publicId.startsWith("cladly/blog/") ? publicId : null;
  } catch {
    return null;
  }
}

export function extractImageUrlsFromMarkdown(content: string) {
  const urls = new Set<string>();

  for (const match of content.matchAll(/!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    urls.add(match[1]);
  }

  for (const match of content.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)) {
    urls.add(match[1]);
  }

  return [...urls];
}

export function collectBlogImagePublicIds(
  content: string,
  ogImage?: string | null,
) {
  const ids = new Set<string>();

  for (const url of extractImageUrlsFromMarkdown(content)) {
    const publicId = extractBlogImagePublicId(url);
    if (publicId) ids.add(publicId);
  }

  if (ogImage) {
    const publicId = extractBlogImagePublicId(ogImage);
    if (publicId) ids.add(publicId);
  }

  return ids;
}

export function diffRemovedBlogImagePublicIds(input: {
  previousContent: string;
  nextContent: string;
  previousOgImage?: string | null;
  nextOgImage?: string | null;
}) {
  const previous = collectBlogImagePublicIds(
    input.previousContent,
    input.previousOgImage,
  );
  const next = collectBlogImagePublicIds(input.nextContent, input.nextOgImage);

  return [...previous].filter((publicId) => !next.has(publicId));
}
