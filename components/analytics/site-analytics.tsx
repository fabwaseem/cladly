import { Suspense } from "react";
import {
  GoogleAnalytics,
  GoogleTagManager,
} from "@next/third-parties/google";

import { AnalyticsPageView } from "@/components/analytics/analytics-page-view";
import {
  getSiteAnalyticsMode,
  siteAnalytics,
} from "@/lib/analytics/site-config";

/** GTM bootstrap — render as a direct child of `<html>`. */
export function SiteTagManager() {
  if (!siteAnalytics.gtmId) return null;

  return (
    <GoogleTagManager
      gtmId={siteAnalytics.gtmId}
      auth={siteAnalytics.gtmAuth}
      preview={siteAnalytics.gtmPreview}
    />
  );
}

/** GA4 + SPA page views — render inside `<body>`. Skipped when GTM is active. */
export function SiteGoogleAnalytics() {
  const mode = getSiteAnalyticsMode();
  if (mode !== "ga" || !siteAnalytics.gaId) return null;

  return (
    <>
      <GoogleAnalytics gaId={siteAnalytics.gaId} />
      <Suspense fallback={null}>
        <AnalyticsPageView mode="ga" />
      </Suspense>
    </>
  );
}

/** GTM SPA page views — render inside `<body>`. */
export function SiteTagManagerPageViews() {
  const mode = getSiteAnalyticsMode();
  if (mode !== "gtm") return null;

  return (
    <Suspense fallback={null}>
      <AnalyticsPageView mode="gtm" />
    </Suspense>
  );
}
