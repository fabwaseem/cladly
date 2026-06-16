import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { guardAiGeneration } from "@/lib/ai/guard-generation";
import { requireAiEnabled } from "@/lib/ai/guard";
import { creditsExhaustedResponse } from "@/lib/billing/api-response";
import { CreditsExhaustedError } from "@/lib/billing/errors";
import { serializeProfile } from "@/lib/api/serialize-profile";
import { buildPageEnhancementContext } from "@/lib/page-enhancement/context";
import { pageEnhanceRequestSchema } from "@/lib/page-enhancement/schema";
import {
  AiGenerationError,
  AiNotConfiguredError,
  generatePageEnhancement,
} from "@/lib/services/ai/page-enhancement";
import { getAccessibleProfile } from "@/lib/api/profile-access";

export async function POST(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const aiDenied = requireAiEnabled();
  if (aiDenied) return aiDenied;

  const guardDenied = await guardAiGeneration(session.user.id, "aiEnhance");
  if (guardDenied) return guardDenied;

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

  const profile = await getAccessibleProfile(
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
      session.user.id,
      context,
      parsed.data.instructions,
    );

    return NextResponse.json({ suggestion });
  } catch (error) {
    if (error instanceof CreditsExhaustedError) {
      return creditsExhaustedResponse(error);
    }

    if (error instanceof AiNotConfiguredError) {
      return NextResponse.json({ error: "ai_not_configured" }, { status: 503 });
    }

    if (error instanceof AiGenerationError) {
      console.error("[ai-enhance]", error.code, error.message);
      return NextResponse.json(
        { error: error.code, code: error.code },
        { status: 422 },
      );
    }

    console.error("[ai-enhance] unexpected error:", error);
    return NextResponse.json({ error: "generation_failed", code: "generation_failed" }, { status: 422 });
  }
}
