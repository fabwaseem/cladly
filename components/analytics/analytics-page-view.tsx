"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { siteAnalytics, type SiteAnalyticsMode } from "@/lib/analytics/site-config";

type AnalyticsPageViewProps = {
  mode: SiteAnalyticsMode;
};

/**
 * Sends virtual page views on App Router client navigations.
 * Initial loads are handled by GoogleAnalytics / GTM bootstrap.
 */
export function AnalyticsPageView({ mode }: AnalyticsPageViewProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const query = searchParams.toString();
    const pagePath = query ? `${pathname}?${query}` : pathname;

    if (mode === "ga" && siteAnalytics.gaId) {
      const gaId = siteAnalytics.gaId;
      void import("@next/third-parties/google").then(({ sendGAEvent }) => {
        sendGAEvent("config", gaId, { page_path: pagePath });
      });
      return;
    }

    if (mode === "gtm") {
      void import("@next/third-parties/google").then(({ sendGTMEvent }) => {
        sendGTMEvent({
          event: "page_view",
          page_path: pagePath,
        });
      });
    }
  }, [mode, pathname, searchParams]);

  return null;
}
