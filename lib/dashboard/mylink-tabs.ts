export const MYLINK_PAGE_TABS = ["Links", "Skins", "Page SEO", "Settings"] as const;

export type MylinkPageTab = (typeof MYLINK_PAGE_TABS)[number];

export type MylinkTabSlug = "links" | "skins" | "seo" | "settings";

const TAB_TO_SLUG: Record<MylinkPageTab, MylinkTabSlug | null> = {
  Links: null,
  Skins: "skins",
  "Page SEO": "seo",
  Settings: "settings",
};

const SLUG_TO_TAB: Record<MylinkTabSlug, MylinkPageTab> = {
  links: "Links",
  skins: "Skins",
  seo: "Page SEO",
  settings: "Settings",
};

export function mylinkTabFromSlug(slug: string | null | undefined): MylinkPageTab {
  if (!slug) return "Links";
  return SLUG_TO_TAB[slug as MylinkTabSlug] ?? "Links";
}

export function mylinkTabToSlug(tab: MylinkPageTab): MylinkTabSlug | null {
  return TAB_TO_SLUG[tab];
}

export function mylinkTabHref(tab: MylinkPageTab): string {
  const slug = mylinkTabToSlug(tab);
  return slug ? `/dashboard?tab=${slug}` : "/dashboard";
}
