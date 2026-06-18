export const siteConfig = {
  name: "Cladly",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "https://cladly.bio",
  title: "Cladly | Grow Your Presence. Own Your Audience.",
  tagline: "Grow Your Presence. Own Your Audience.",
  description:
    "Build a beautiful home for your content, socials, and everything you want people to discover—all in one place.",
  metaDescription:
    "Build a beautiful home for your content, socials, and everything you want people to discover—all in one place. Free at cladly.bio.",
  keywords: [
    "link in bio",
    "link in bio tool",
    "linktree alternative",
    "bio link",
    "bio link page",
    "own your audience",
    "social media landing page",
    "one link for social media",
    "creator bio link",
    "audience growth",
    "professional link in bio",
    "personal landing page",
    "social media links page",
    "instagram bio link",
    "linkedin bio link",
    "creator link page",
    "cladly",
  ],
  locale: "en_US",
  twitterHandle: "@cladly",
  ogImage: "/opengraph-image",
} as const;

export function absoluteUrl(path = "/"): string {
  return new URL(path, siteConfig.url).toString();
}
