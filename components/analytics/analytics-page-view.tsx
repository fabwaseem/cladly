"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { siteAnalytics } from "@/lib/analytics/site-config";

/**
 * Sends virtual page views on App Router client navigations.
 * Initial loads are handled by the GoogleAnalytics bootstrap.
 */
export function AnalyticsPageView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!siteAnalytics.gaId) return;

    const query = searchParams.toString();
    const pagePath = query ? `${pathname}?${query}` : pathname;
    const gaId = siteAnalytics.gaId;

    void import("@next/third-parties/google").then(({ sendGAEvent }) => {
      sendGAEvent("config", gaId, { page_path: pagePath });
    });
  }, [pathname, searchParams]);

  return null;
}
