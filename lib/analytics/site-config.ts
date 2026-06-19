/** Public marketing analytics IDs — set in env, never commit real values. */
export const siteAnalytics = {
  gaId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || undefined,
} as const;

export function isSiteAnalyticsEnabled(): boolean {
  return Boolean(siteAnalytics.gaId);
}
