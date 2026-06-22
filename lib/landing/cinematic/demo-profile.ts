import type { BlockDto, ProfileDto } from "@/lib/api/types";
import type { BlockConfigMap, BlockType } from "@/lib/blocks/types";
import { DEFAULT_SKIN_ID } from "@/lib/skins/registry";

const NOW = "2026-01-01T00:00:00.000Z";

const CLADLY_HERO_IMAGE =
  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80&auto=format&fit=crop";

function block<T extends BlockType>(
  id: string,
  position: number,
  type: T,
  config: BlockConfigMap[T],
): BlockDto {
  return { id, type, config, position, enabled: true } as BlockDto;
}

const blocks: BlockDto[] = [
  block("landing-banner", 0, "banner", {
    title: "14 skins. One platform.",
    message: "Every demo page on cladly.bio showcases a live skin with real blocks.",
    url: "https://cladly.com",
    buttonLabel: "Start free",
    style: "accent",
  }),
  block("landing-text", 1, "text", {
    content: "Built for how you work",
    style: "heading",
    align: "center",
  }),
  block("landing-image", 2, "image", {
    url: CLADLY_HERO_IMAGE,
    alt: "Abstract indigo gradient artwork",
    caption: "The Cladly house look — warm canvas, layered cards, indigo accents",
  }),
  block("landing-buttons", 3, "buttonGroup", {
    title: "Get started",
    variant: "fill",
    size: "lg",
    layout: "stack",
    items: [
      { label: "Create your page", url: "https://cladly.com/signup" },
      { label: "Browse skin demos", url: "https://cladly.com/#skins" },
    ],
  }),
  block("landing-stats", 4, "stats", {
    title: "Platform",
    items: [
      { value: "14", label: "Live skins" },
      { value: "22+", label: "Block types" },
      { value: "∞", label: "Links" },
    ],
  }),
  block("landing-social", 5, "social", {
    items: [
      { platform: "twitter", url: "https://x.com/cladly" },
      { platform: "instagram", url: "https://instagram.com/cladly" },
      { platform: "linkedin", url: "https://linkedin.com/company/cladly" },
      { platform: "youtube", url: "https://youtube.com/@cladly" },
    ],
  }),
];

/** Static profile for the landing hero phone preview — mirrors the @cladly demo page. */
export const LANDING_DEMO_PROFILE: ProfileDto = {
  id: "landing-demo-profile",
  userId: "landing-demo-user",
  username: "cladly",
  displayName: "Cladly",
  profileType: "business",
  bio: "Beautiful link-in-bio pages with profession-tailored skins, rich blocks, and analytics — Cladly is for everyone.",
  avatarUrl: null,
  profession: "entrepreneur",
  professionOther: null,
  skinId: DEFAULT_SKIN_ID,
  baseSkinId: DEFAULT_SKIN_ID,
  published: true,
  adminDisabled: false,
  views: 2400,
  seoTitle: "Cladly — Link-in-bio pages with skins for every profession",
  seoDescription:
    "Explore Cladly demo pages: tailored skins, rich blocks, and analytics — for anyone who wants one link that works everywhere.",
  seoKeywords: null,
  seoCanonicalUrl: null,
  seoRobotsNoIndex: false,
  seoRobotsNoFollow: false,
  ogTitle: null,
  ogDescription: null,
  ogImageUrl: null,
  ogType: null,
  ogLocale: null,
  twitterCard: null,
  twitterTitle: null,
  twitterDescription: null,
  twitterImageUrl: null,
  twitterSite: null,
  faviconUrl: null,
  themeColor: "#5B4FE8",
  hideBranding: false,
  skinCustomization: null,
  customSkins: [],
  createdAt: NOW,
  updatedAt: NOW,
  blocks,
};
