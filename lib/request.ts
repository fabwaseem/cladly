import "server-only";

import { headers } from "next/headers";

import { parseClientIp } from "@/lib/ip";

export type RequestContext = {
  ipAddress: string | null;
  userAgent: string | null;
  referrer: string | null;
  country: string | null;
};

export function parseCountry(headersList: Headers): string | null {
  const code =
    headersList.get("cf-ipcountry") ??
    headersList.get("x-vercel-ip-country") ??
    headersList.get("x-country-code");

  if (!code || code.length !== 2 || code === "XX" || code === "T1") {
    return null;
  }
  return code.toUpperCase();
}

export function buildRequestContext(headersList: Headers): RequestContext {
  return {
    ipAddress: parseClientIp(headersList),
    userAgent: headersList.get("user-agent"),
    referrer: headersList.get("referer"),
    country: parseCountry(headersList),
  };
}

export async function getRequestContext(): Promise<RequestContext> {
  const headersList = await headers();
  return buildRequestContext(headersList);
}
