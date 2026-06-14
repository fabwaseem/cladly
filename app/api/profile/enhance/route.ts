import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { requireAiEnabled } from "@/lib/ai/guard";
import { chargeAiGeneration, guardAiGeneration } from "@/lib/ai/guard-generation";
import { serializeProfile } from "@/lib/api/serialize-profile";
import { buildPageEnhancementContext } from "@/lib/page-enhancement/context";
import { pageEnhanceRequestSchema } from "@/lib/page-enhancement/schema";
import {
  AiGenerationError,
  AiNotConfiguredError,
  generatePageEnhancement,
} from "@/lib/services/ai/page-enhancement";
import { getProfileByIdForUser } from "@/lib/services/profile";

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

    await chargeAiGeneration(session.user.id, "aiEnhance");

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
