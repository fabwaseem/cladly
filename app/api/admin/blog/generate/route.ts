import { NextResponse } from "next/server";

import { blogGenerationRequestSchema } from "@/lib/admin/blog-generation-schemas";
import { requireAdminApi } from "@/lib/api/admin-guard";
import { requireAiEnabled } from "@/lib/ai/guard";
import {
  AiGenerationError,
  AiNotConfiguredError,
  generateAdminBlogPost,
} from "@/lib/services/ai/blog-generation";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(request: Request) {
  const { session, response } = await requireAdminApi(request);
  if (response) return response;

  const aiDenied = requireAiEnabled();
  if (aiDenied) return aiDenied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  const parsed = blogGenerationRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  try {
    const suggestion = await generateAdminBlogPost({
      adminUserId: session!.user.id,
      topic: parsed.data.topic,
      instructions: parsed.data.instructions,
      existingPost: parsed.data.existingPost,
    });

    return NextResponse.json({ suggestion });
  } catch (error) {
    if (error instanceof AiNotConfiguredError) {
      return NextResponse.json({ error: "ai_not_configured" }, { status: 503 });
    }

    if (error instanceof AiGenerationError) {
      console.error("[admin/blog/generate]", error.code, error.message);
      return NextResponse.json(
        {
          error: error.code,
          code: error.code,
          message: error.message,
        },
        { status: 422 },
      );
    }

    console.error("[admin/blog/generate] unexpected error:", error);
    return NextResponse.json(
      { error: "generation_failed", code: "generation_failed" },
      { status: 422 },
    );
  }
}
