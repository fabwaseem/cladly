export const MYLINK_PAGE_TABS = [
  "Blocks",
  "Skins",
  "Customize",
  "Page SEO",
  "Settings",
] as const;

export type MylinkPageTab = (typeof MYLINK_PAGE_TABS)[number];

export type MylinkTabSlug =
  | "blocks"
  | "skins"
  | "customize"
  | "seo"
  | "settings";

const TAB_TO_SLUG: Record<MylinkPageTab, MylinkTabSlug | null> = {
  Blocks: null,
  Skins: "skins",
  Customize: "customize",
  "Page SEO": "seo",
  Settings: "settings",
};

const SLUG_TO_TAB: Record<MylinkTabSlug, MylinkPageTab> = {
  blocks: "Blocks",
  skins: "Skins",
  customize: "Customize",
  seo: "Page SEO",
  settings: "Settings",
};

export function mylinkTabFromSlug(slug: string | null | undefined): MylinkPageTab {
  if (!slug) return "Blocks";
  return SLUG_TO_TAB[slug as MylinkTabSlug] ?? "Blocks";
}

export function mylinkTabToSlug(tab: MylinkPageTab): MylinkTabSlug | null {
  return TAB_TO_SLUG[tab];
}

export function mylinkTabHref(tab: MylinkPageTab): string {
  const slug = mylinkTabToSlug(tab);
  return slug ? `/dashboard?tab=${slug}` : "/dashboard";
}
