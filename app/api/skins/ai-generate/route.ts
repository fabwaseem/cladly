import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { requireApiSession } from "@/lib/api/auth-guard";
import { guardAiGeneration } from "@/lib/ai/guard-generation";
import { requireAiEnabled } from "@/lib/ai/guard";
import { creditsExhaustedResponse } from "@/lib/billing/api-response";
import { CreditsExhaustedError } from "@/lib/billing/errors";
import {
  AiGenerationError,
  AiNotConfiguredError,
  generateSkinTokensFromDescription,
} from "@/lib/services/ai/skin-generation";
import { getSkinTokens } from "@/lib/skins/definitions";
import { isValidSkinId } from "@/lib/skins/registry";

const RequestSchema = z.object({
  description: z.string().trim().min(3).max(500),
  skinId: z.string(),
});

export async function POST(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const aiDenied = requireAiEnabled();
  if (aiDenied) return aiDenied;

  const guardDenied = await guardAiGeneration(session.user.id, "aiSkin");
  if (guardDenied) return guardDenied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  const { description, skinId } = parsed.data;

  if (!isValidSkinId(skinId)) {
    return NextResponse.json({ error: "unknown_skin" }, { status: 400 });
  }

  try {
    const defaults = getSkinTokens(skinId);
    const tokens = await generateSkinTokensFromDescription(
      session.user.id,
      description,
      defaults,
    );

    return NextResponse.json({ tokens });
  } catch (error) {
    if (error instanceof CreditsExhaustedError) {
      return creditsExhaustedResponse(error);
    }

    if (error instanceof AiNotConfiguredError) {
      return NextResponse.json({ error: "ai_not_configured" }, { status: 503 });
    }

    if (error instanceof AiGenerationError) {
      console.error("[ai-skin-generate]", error.code, error.message);
      return NextResponse.json(
        { error: error.code, code: error.code },
        { status: 422 },
      );
    }

    console.error("[ai-skin-generate] unexpected error:", error);
    return NextResponse.json({ error: "generation_failed", code: "generation_failed" }, { status: 422 });
  }
}
