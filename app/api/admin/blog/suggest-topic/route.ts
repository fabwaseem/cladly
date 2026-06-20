import { NextResponse } from "next/server";

import { blogTopicSuggestionRequestSchema } from "@/lib/admin/blog-generation-schemas";
import { requireAdminApi } from "@/lib/api/admin-guard";
import { requireAiEnabled } from "@/lib/ai/guard";
import {
  AiGenerationError,
  AiNotConfiguredError,
  suggestAdminBlogTopic,
} from "@/lib/services/ai/blog-topic-suggestion";

export const runtime = "nodejs";
export const maxDuration = 60;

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

  const parsed = blogTopicSuggestionRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  try {
    const suggestion = await suggestAdminBlogTopic({
      adminUserId: session!.user.id,
      topicDraft: parsed.data.topic,
      instructionsDraft: parsed.data.instructions,
      existingPost: parsed.data.existingPost,
    });

    return NextResponse.json({ suggestion });
  } catch (error) {
    if (error instanceof AiNotConfiguredError) {
      return NextResponse.json({ error: "ai_not_configured" }, { status: 503 });
    }

    if (error instanceof AiGenerationError) {
      console.error("[admin/blog/suggest-topic]", error.code, error.message);
      return NextResponse.json(
        {
          error: error.code,
          code: error.code,
          message: error.message,
        },
        { status: 422 },
      );
    }

    console.error("[admin/blog/suggest-topic] unexpected error:", error);
    return NextResponse.json(
      { error: "generation_failed", code: "generation_failed" },
      { status: 422 },
    );
  }
}
