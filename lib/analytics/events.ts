"use client";

import { sendGAEvent } from "@next/third-parties/google";

import { isSiteAnalyticsEnabled } from "@/lib/analytics/site-config";

type AnalyticsEventParams = Record<string, string | number | boolean | undefined>;

/** Fire a custom event through GA4 when configured. */
export function trackSiteEvent(
  eventName: string,
  params: AnalyticsEventParams = {},
) {
  if (!isSiteAnalyticsEnabled()) return;
  sendGAEvent("event", eventName, params);
}

/** Common conversion helpers */
export const siteAnalyticsEvents = {
  signUp: (method = "email") => trackSiteEvent("sign_up", { method }),
  login: (method = "email") => trackSiteEvent("login", { method }),
  createPage: () => trackSiteEvent("create_page"),
  publishPage: () => trackSiteEvent("publish_page"),
  ctaClick: (location: string) =>
    trackSiteEvent("cta_click", { location }),
} as const;

export { sendGAEvent };
