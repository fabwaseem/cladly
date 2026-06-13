import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { requireAiEnabled } from "@/lib/ai/guard";
import { upgradeRequiredResponse } from "@/lib/billing/api-response";
import { requireFeature } from "@/lib/billing/access";
import { serializeProfile } from "@/lib/api/serialize-profile";
import { buildPageEnhancementContext } from "@/lib/page-enhancement/context";
import { pageEnhanceRequestSchema } from "@/lib/page-enhancement/schema";
import {
  AiGenerationError,
  AiNotConfiguredError,
  generatePageEnhancement,
} from "@/lib/services/ai/page-enhancement";
import { getProfileByIdForUser } from "@/lib/services/profile";

const RATE_LIMIT = new Map<string, { count: number; resetAt: number }>();
const MAX_PER_HOUR = 10;

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const entry = RATE_LIMIT.get(userId);

  if (!entry || entry.resetAt < now) {
    RATE_LIMIT.set(userId, { count: 1, resetAt: now + 60 * 60 * 1000 });
    return true;
  }

  if (entry.count >= MAX_PER_HOUR) return false;
  entry.count += 1;
  return true;
}

export async function POST(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const aiDenied = requireAiEnabled();
  if (aiDenied) return aiDenied;

  const denied = await requireFeature(session.user.id, "aiEnhance");
  if (denied) return upgradeRequiredResponse(denied);

  if (!checkRateLimit(session.user.id)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  const parsed = pageEnhanceRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  const profile = await getProfileByIdForUser(
    parsed.data.profileId,
    session.user.id,
  );

  if (!profile) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const profileDto = await serializeProfile(profile);
  const context = buildPageEnhancementContext(profileDto);

  try {
    const suggestion = await generatePageEnhancement(
      context,
      parsed.data.instructions,
    );

    return NextResponse.json({ suggestion });
  } catch (error) {
    if (error instanceof AiNotConfiguredError) {
      return NextResponse.json({ error: "ai_not_configured" }, { status: 503 });
    }

    if (error instanceof AiGenerationError) {
      return NextResponse.json(
        { error: error.code === "upstream_error" ? "generation_failed" : error.code },
        { status: 422 },
      );
    }

    return NextResponse.json({ error: "generation_failed" }, { status: 422 });
  }
}
