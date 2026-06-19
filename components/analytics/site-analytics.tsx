import { Suspense } from "react";
import { GoogleAnalytics } from "@next/third-parties/google";

import { AnalyticsPageView } from "@/components/analytics/analytics-page-view";
import { siteAnalytics } from "@/lib/analytics/site-config";

/** GA4 + SPA page views — render inside `<body>`. */
export function SiteGoogleAnalytics() {
  if (!siteAnalytics.gaId) return null;

  return (
    <>
      <GoogleAnalytics gaId={siteAnalytics.gaId} />
      <Suspense fallback={null}>
        <AnalyticsPageView />
      </Suspense>
    </>
  );
}
