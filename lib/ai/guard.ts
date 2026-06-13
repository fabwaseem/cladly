import "server-only";

import { NextResponse } from "next/server";

import { isAiEnabled } from "@/lib/ai/config";

export function aiDisabledResponse() {
  return NextResponse.json({ error: "ai_not_configured" }, { status: 503 });
}

export function requireAiEnabled(): NextResponse | null {
  if (!isAiEnabled()) {
    return aiDisabledResponse();
  }
  return null;
}
