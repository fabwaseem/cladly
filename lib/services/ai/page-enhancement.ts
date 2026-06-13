import "server-only";

import { ZodError } from "zod";

import { coercePageEnhancementPayload } from "@/lib/page-enhancement/ai-normalize";
import type { PageEnhancementContext } from "@/lib/page-enhancement/context";
import {
  normalizeEnhancementBlocks,
  pageEnhancementAiResponseSchema,
} from "@/lib/page-enhancement/schema";
import type { PageEnhancementSuggestion } from "@/lib/page-enhancement/types";

import {
  writeAiGenerationDebugLog,
  type AiGenerationLogStage,
} from "./ai-generation-debug-log";
import {
  AiGenerationError,
  AiNotConfiguredError,
  getOpenAIModel,
  requireOpenAIClient,
} from "./openai";
import {
  buildPageEnhancementUserMessage,
  PAGE_ENHANCEMENT_SYSTEM_PROMPT,
} from "./page-enhancement-prompt";

export { AiNotConfiguredError, AiGenerationError };

type GenerationContext = {
  profileId: string;
  username: string;
  model: string;
  rawContent?: string;
};

async function logGenerationFailure(
  stage: AiGenerationLogStage,
  context: GenerationContext,
  details: {
    parseError?: string;
    zodIssues?: unknown;
    upstreamError?: string;
  } = {},
): Promise<void> {
  await writeAiGenerationDebugLog({
    timestamp: new Date().toISOString(),
    feature: "page-enhancement",
    stage,
    model: context.model,
    rawContent: context.rawContent,
    context: {
      profileId: context.profileId,
      username: context.username,
    },
    ...details,
  });
}

function parseJsonContent(raw: string): unknown {
  const trimmed = raw.trim();
  const cleaned = trimmed
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const jsonStart = cleaned.indexOf("{");
  const jsonEnd = cleaned.lastIndexOf("}");
  const candidate =
    jsonStart >= 0 && jsonEnd > jsonStart
      ? cleaned.slice(jsonStart, jsonEnd + 1)
      : cleaned;

  try {
    return JSON.parse(candidate);
  } catch (error) {
    const message = error instanceof Error ? error.message : "JSON.parse failed";
    throw new AiGenerationError("invalid_json", message);
  }
}

export async function generatePageEnhancement(
  context: PageEnhancementContext,
  instructions?: string,
): Promise<PageEnhancementSuggestion> {
  const client = requireOpenAIClient();
  const model = getOpenAIModel();
  const userMessage = buildPageEnhancementUserMessage(context, instructions);
  const logContext: GenerationContext = {
    profileId: context.profileId ?? context.username,
    username: context.username,
    model,
  };

  let completion;
  try {
    completion = await client.chat.completions.create({
      model,
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 4096,
      messages: [
        { role: "system", content: PAGE_ENHANCEMENT_SYSTEM_PROMPT },
        { role: "user", content: userMessage },
      ],
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "OpenAI request failed";
    await logGenerationFailure("upstream_error", logContext, { upstreamError: message });
    throw new AiGenerationError("upstream_error", message);
  }

  const content = completion.choices[0]?.message?.content;
  if (!content?.trim()) {
    logContext.rawContent = content ?? "";
    await logGenerationFailure("empty_response", logContext);
    throw new AiGenerationError("empty_response", "Model returned no content");
  }

  logContext.rawContent = content;

  let parsed: unknown;
  try {
    parsed = parseJsonContent(content);
  } catch (error) {
    if (error instanceof AiGenerationError && error.code === "invalid_json") {
      await logGenerationFailure("json_parse", logContext, { parseError: error.message });
    }
    throw error;
  }

  parsed = coercePageEnhancementPayload(parsed);

  let validated;
  try {
    validated = pageEnhancementAiResponseSchema.parse(parsed);
  } catch (error) {
    if (error instanceof ZodError) {
      await logGenerationFailure("zod_validation", logContext, {
        zodIssues: error.issues,
        parseError: error.message,
      });
      throw new AiGenerationError("invalid_json", error.message);
    }
    throw error;
  }

  let blocks;
  try {
    ({ blocks } = normalizeEnhancementBlocks(validated.blocks));
  } catch (error) {
    await logGenerationFailure("empty_blocks", logContext, {
      parseError: error instanceof Error ? error.message : "No valid blocks",
    });
    throw error;
  }

  return {
    bio: validated.bio,
    blocks,
  };
}
