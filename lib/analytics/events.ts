"use client";

import {
  sendGAEvent,
  sendGTMEvent,
} from "@next/third-parties/google";

import { getSiteAnalyticsMode } from "@/lib/analytics/site-config";

type AnalyticsEventParams = Record<string, string | number | boolean | undefined>;

/** Fire a custom event through whichever analytics provider is configured. */
export function trackSiteEvent(
  eventName: string,
  params: AnalyticsEventParams = {},
) {
  const mode = getSiteAnalyticsMode();
  if (!mode) return;

  const payload = { ...params, event: eventName };

  if (mode === "gtm") {
    sendGTMEvent(payload);
    return;
  }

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

export { sendGAEvent, sendGTMEvent };
