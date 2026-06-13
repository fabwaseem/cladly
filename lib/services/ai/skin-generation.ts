import "server-only";

import { ZodError } from "zod";

import { coerceAiSkinPayload, normalizeAiSkinTokens } from "@/lib/skins/ai-normalize";
import type { SkinTokens, UserSkinCustomization } from "@/lib/skins/tokens";
import { SkinTokensPartialSchema } from "@/lib/skins/tokens-schema";

import {
  buildSkinGenerationUserMessage,
  SKIN_GENERATION_SYSTEM_PROMPT,
} from "./skin-generation-prompt";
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

export { AiNotConfiguredError, AiGenerationError };

type GenerationContext = {
  skinId: string;
  description: string;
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
    feature: "skin",
    stage,
    model: context.model,
    rawContent: context.rawContent,
    context: {
      skinId: context.skinId,
      description: context.description,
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

export async function generateSkinTokensFromDescription(
  description: string,
  baseSkin: SkinTokens,
): Promise<UserSkinCustomization> {
  const client = requireOpenAIClient();
  const model = getOpenAIModel();
  const userMessage = buildSkinGenerationUserMessage(description, baseSkin);
  const context: GenerationContext = {
    skinId: baseSkin.id,
    description,
    model,
  };

  let completion;
  try {
    completion = await client.chat.completions.create({
      model,
      response_format: { type: "json_object" },
      temperature: 0.75,
      max_tokens: 2048,
      messages: [
        { role: "system", content: SKIN_GENERATION_SYSTEM_PROMPT },
        { role: "user", content: userMessage },
      ],
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "OpenAI request failed";
    await logGenerationFailure("upstream_error", context, { upstreamError: message });
    throw new AiGenerationError("upstream_error", message);
  }

  const content = completion.choices[0]?.message?.content;
  if (!content?.trim()) {
    context.rawContent = content ?? "";
    await logGenerationFailure("empty_response", context);
    throw new AiGenerationError("empty_response", "Model returned no content");
  }

  context.rawContent = content;

  let parsed: unknown;
  try {
    parsed = parseJsonContent(content);
  } catch (error) {
    if (error instanceof AiGenerationError && error.code === "invalid_json") {
      await logGenerationFailure("json_parse", context, { parseError: error.message });
    }
    throw error;
  }

  parsed = coerceAiSkinPayload(parsed);

  let validated;
  try {
    validated = SkinTokensPartialSchema.parse(parsed);
  } catch (error) {
    if (error instanceof ZodError) {
      await logGenerationFailure("zod_validation", context, {
        zodIssues: error.issues,
        parseError: error.message,
      });
      throw new AiGenerationError("invalid_json", error.message);
    }
    throw error;
  }

  const normalized = normalizeAiSkinTokens(validated, baseSkin.id);

  if (
    !normalized.colors &&
    !normalized.typography &&
    !normalized.layout &&
    !normalized.background &&
    !normalized.custom
  ) {
    await logGenerationFailure("empty_tokens", context, {
      parseError: "Model returned no usable token sections after normalization",
    });
    throw new AiGenerationError("empty_tokens", "Model returned no usable tokens");
  }

  return normalized;
}
