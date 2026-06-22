import { SKINS } from "@/lib/skins/registry";
import { siteConfig } from "@/lib/seo/site";

export const BRAND = siteConfig.name;

export const NAV_ITEMS = [
  { label: "Home", id: "home" },
  { label: "Features", id: "features" },
  { label: "Skins", id: "skins" },
  { label: "How it works", id: "how-it-works" },
  { label: "Insight", id: "insights" },
  { label: "Pricing", id: "pricing" },
  { label: "FAQ", id: "faq" },
  { label: "Sign up", id: "signup", href: "/signup" },
] as const;

export function getNavItems(showPricing: boolean) {
  return showPricing
    ? NAV_ITEMS
    : NAV_ITEMS.filter((item) => item.id !== "pricing");
}

export function getDesktopNavItems(showPricing: boolean) {
  return getNavItems(showPricing).filter((item) => item.id !== "signup");
}

export const HERO_EYEBROW = "One link. Your whole presence.";

export const HERO_LINES = [
  "Your audience is growing.",
  "Your bio link should too.",
];

export const HERO_CARD_ITEMS = [
  { caption: "Smart links", title: "Type your @handle — we build the URL." },
  { caption: "Skins", title: "Layout, type, and motion — not just colors." },
  { caption: "Insight", title: "Views, clicks, and CTR — built in." },
] as const;

export const PLATFORMS = [
  "Instagram",
  "TikTok",
  "YouTube",
  "LinkedIn",
  "X",
  "Spotify",
  "Twitch",
  "Discord",
] as const;

export const FEATURED_SKINS = SKINS.slice(0, 4).map((skin) => ({
  id: skin.id,
  name: skin.name,
  category: skin.profession,
  year: "Live",
  description: skin.tagline,
  tags: [skin.profession, "Skin", "Demo"],
  accent: skin.previewAccent,
}));

export const CAROUSEL_SKINS = SKINS.filter((skin) => !skin.comingSoon).map((skin) => ({
  id: skin.id,
  name: skin.name,
  category: skin.profession,
  year: "Live",
  description: skin.tagline,
  tags: [skin.profession, "Skin", "Demo"],
  accent: skin.previewAccent,
}));

export const FEATURES = [
  {
    title: "One page, every platform",
    description:
      "Instagram, TikTok, YouTube, LinkedIn, email signature — one link ties them all together.",
  },
  {
    title: "Links that build themselves",
    description:
      "Type your @handle and Cladly builds the URL. Drag to reorder, toggle to hide.",
  },
  {
    title: "Skins, not themes",
    description:
      "A theme swaps colors. A skin rebuilds layout, typography, and motion from scratch.",
  },
  {
    title: "Analytics built in",
    description:
      "Views, clicks, CTR, top links, and peak hours — no pixels, no setup doc.",
  },
] as const;

export const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Claim your link",
    description: "Sign up and claim cladly.bio/yourname before someone else does.",
  },
  {
    step: "02",
    title: "Add your links",
    description:
      "Pick your platforms and type your handle — we build the URLs. Drag to reorder.",
  },
  {
    step: "03",
    title: "Paste it everywhere",
    description:
      "Hit publish and drop your one link in every bio. Watch views roll into Insight.",
  },
] as const;

export const STATS = [
  { value: 14, suffix: "+", label: "Skins" },
  { value: 0, suffix: "∞", label: "Links per page", display: "∞" },
  { value: 3, suffix: " min", label: "To publish", prefix: "<" },
] as const;

export const ABOUT_STATEMENT = {
  lead: "We built Cladly so creators can",
  muted:
    "own one beautiful page for every profile, post, and link — with skins, analytics, and design that grows with your audience.",
};

export const ABOUT_HIGHLIGHTS = [
  { value: "14", label: "Profession-tailored skins" },
  { value: "22+", label: "Rich content blocks" },
  { value: "Live", label: "Analytics on every page" },
] as const;

export const FOOTER_TAGLINE = siteConfig.description;

export const SIGNUP_HREF = "/signup";
