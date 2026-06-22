export function isHomePath(pathname: string) {
  return pathname === "/";
}

export function marketingSectionHref(id: string) {
  return `/#${id}`;
}

export function isInternalHref(href: string) {
  if (!href) return false;
  if (
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("http://") ||
    href.startsWith("https://")
  ) {
    return false;
  }
  return href.startsWith("/");
}

export function getHashFromHref(href: string) {
  const hashIndex = href.indexOf("#");
  if (hashIndex === -1) return null;
  return href.slice(hashIndex + 1) || null;
}
