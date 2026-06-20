export function buildBlogImageFolder(slug?: string) {
  const safeSlug = (slug?.trim() || "drafts")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `cladly/blog/${safeSlug || "drafts"}`;
}
