export const siteConfig = {
  name: "Cladly",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "https://cladly.bio",
  title: "Cladly — Link-in-bio built for your profession",
  tagline: "Pick your profession. Wear your link.",
  description:
    "Create a link-in-bio that fits your craft — not a generic list. Pick a profession-native skin, add your links, and publish at cladly.bio/yourname in under 3 minutes. Free to start.",
  keywords: [
    "link in bio",
    "link in bio tool",
    "linktree alternative",
    "best link in bio",
    "bio link",
    "bio link page",
    "link in bio for designers",
    "link in bio for developers",
    "link in bio for musicians",
    "link in bio for doctors",
    "professional link in bio",
    "personal landing page",
    "social media links page",
    "one link for social media",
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
