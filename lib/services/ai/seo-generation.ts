import "server-only";

import { ZodError } from "zod";

import { coerceSeoAiPayload } from "@/lib/seo-generation/ai-normalize";
import type { SeoGenerationContext } from "@/lib/seo-generation/context";
import {
  normalizeSeoGeneration,
  seoGenerationAiResponseSchema,
} from "@/lib/seo-generation/schema";
import type { SeoGenerationSuggestion } from "@/lib/seo-generation/types";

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
  buildSeoGenerationUserMessage,
  SEO_GENERATION_SYSTEM_PROMPT,
} from "./seo-generation-prompt";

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
    feature: "seo",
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

export async function generateSeoFromProfile(
  context: SeoGenerationContext,
  instructions?: string,
): Promise<SeoGenerationSuggestion> {
  const client = requireOpenAIClient();
  const model = getOpenAIModel();
  const userMessage = buildSeoGenerationUserMessage(context, instructions);
  const logContext: GenerationContext = {
    profileId: context.profileId,
    username: context.username,
    model,
  };

  let completion;
  try {
    completion = await client.chat.completions.create({
      model,
      response_format: { type: "json_object" },
      temperature: 0.65,
      max_tokens: 2048,
      messages: [
        { role: "system", content: SEO_GENERATION_SYSTEM_PROMPT },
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

  parsed = coerceSeoAiPayload(parsed);

  let validated;
  try {
    validated = seoGenerationAiResponseSchema.parse(parsed);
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

  return normalizeSeoGeneration(validated);
}
