import "server-only";

import { headers } from "next/headers";

import { parseClientIp } from "@/lib/ip";

export type RequestContext = {
  ipAddress: string | null;
  userAgent: string | null;
  referrer: string | null;
};

export async function getRequestContext(): Promise<RequestContext> {
  const headersList = await headers();

  return {
    ipAddress: parseClientIp(headersList),
    userAgent: headersList.get("user-agent"),
    referrer: headersList.get("referer"),
  };
}
