export const MYLINK_PAGE_TABS = [
  "Blocks",
  "Skins",
  "Customize",
  "Page SEO",
  "Settings",
] as const;

export type MylinkPageTab = (typeof MYLINK_PAGE_TABS)[number];

export const MYLINK_PAGE_TAB_META: Record<
  MylinkPageTab,
  { label: string; mobileLabel?: string }
> = {
  Blocks: { label: "Blocks" },
  Skins: { label: "Skins" },
  Customize: { label: "Customize" },
  "Page SEO": { label: "Page SEO", mobileLabel: "SEO" },
  Settings: { label: "Settings" },
};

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

export function mylinkDashboardHref(options?: {
  tab?: MylinkTabSlug;
  customizer?: CustomizerTabSlug;
}): string {
  const params = new URLSearchParams();
  if (options?.tab) params.set("tab", options.tab);
  if (options?.customizer) params.set("customizer", options.customizer);
  const query = params.toString();
  return query ? `/dashboard?${query}` : "/dashboard";
}

export const CUSTOMIZER_TAB_SLUGS = [
  "colors",
  "typography",
  "layout",
  "background",
  "skin",
  "ai",
] as const;

export type CustomizerTabSlug = (typeof CUSTOMIZER_TAB_SLUGS)[number];

export function isCustomizerTabSlug(
  value: string | null | undefined,
): value is CustomizerTabSlug {
  return (
    value != null &&
    (CUSTOMIZER_TAB_SLUGS as readonly string[]).includes(value)
  );
}

export function resolveCustomizerTab(
  param: string | null | undefined,
  includeSkinTab: boolean,
  includeAiTab = true,
): CustomizerTabSlug {
  if (!isCustomizerTabSlug(param)) return "colors";
  if (param === "skin" && !includeSkinTab) return "colors";
  if (param === "ai" && !includeAiTab) return "colors";
  return param;
}

export function customizeTabHref(customizerTab?: CustomizerTabSlug): string {
  return mylinkDashboardHref(
    customizerTab
      ? { tab: "customize", customizer: customizerTab }
      : { tab: "customize" },
  );
}
