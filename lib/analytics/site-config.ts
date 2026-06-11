/** Public marketing analytics IDs — set in env, never commit real values. */
export const siteAnalytics = {
  gtmId: process.env.NEXT_PUBLIC_GTM_ID?.trim() || undefined,
  gaId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || undefined,
  gtmAuth: process.env.NEXT_PUBLIC_GTM_AUTH?.trim() || undefined,
  gtmPreview: process.env.NEXT_PUBLIC_GTM_PREVIEW?.trim() || undefined,
} as const;

export type SiteAnalyticsMode = "gtm" | "ga";

/**
 * Prefer GTM when both are set — configure GA4 inside the GTM container
 * to avoid double-counting page views.
 */
export function getSiteAnalyticsMode(): SiteAnalyticsMode | null {
  if (siteAnalytics.gtmId) return "gtm";
  if (siteAnalytics.gaId) return "ga";
  return null;
}

export function isSiteAnalyticsEnabled(): boolean {
  return getSiteAnalyticsMode() !== null;
}
