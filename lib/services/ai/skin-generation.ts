import "server-only";

import { ZodError } from "zod";

import { AI_CREDIT_COSTS } from "@/lib/billing/plans";
import {
  coerceAiSkinPayload,
  normalizeAiSkinTokens,
} from "@/lib/skins/ai-normalize";
import type { SkinTokens, UserSkinCustomization } from "@/lib/skins/tokens";
import { SkinTokensPartialSchema } from "@/lib/skins/tokens-schema";

import {
  buildSkinGenerationSystemPrompt,
  buildSkinGenerationUserMessage,
} from "./skin-generation-prompt";
import {
  writeAiGenerationDebugLog,
  type AiGenerationLogStage,
} from "./ai-generation-debug-log";
import { AiGenerationError, AiNotConfiguredError } from "./openai";
import { runAiChatCompletion } from "./run-chat-completion";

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
    const message =
      error instanceof Error ? error.message : "JSON.parse failed";
    throw new AiGenerationError("invalid_json", message);
  }
}

export async function generateSkinTokensFromDescription(
  userId: string,
  description: string,
  baseSkin: SkinTokens,
): Promise<UserSkinCustomization> {
  const userMessage = buildSkinGenerationUserMessage(description, baseSkin);
  const context: GenerationContext = {
    skinId: baseSkin.id,
    description,
    model: "gpt-5.4-mini",
  };

  try {
    return await runAiChatCompletion({
      userId,
      feature: "aiSkin",
      creditCost: AI_CREDIT_COSTS.aiSkin,
      temperature: 0.75,
      maxCompletionTokens: 4096,
      metadata: {
        skinId: baseSkin.id,
        description,
      },
      messages: [
        { role: "system", content: buildSkinGenerationSystemPrompt(baseSkin.id) },
        { role: "user", content: userMessage },
      ],
      parse: (content) => {
        context.rawContent = content;

        let parsed: unknown;
        try {
          parsed = parseJsonContent(content);
        } catch (error) {
          if (error instanceof AiGenerationError && error.code === "invalid_json") {
            void logGenerationFailure("json_parse", context, {
              parseError: error.message,
            });
          }
          throw error;
        }

        parsed = coerceAiSkinPayload(parsed);

        try {
          const validated = SkinTokensPartialSchema.parse(parsed);
          const normalized = normalizeAiSkinTokens(validated, baseSkin.id);

          if (
            !normalized.colors &&
            !normalized.typography &&
            !normalized.layout &&
            !normalized.background &&
            !normalized.custom
          ) {
            void logGenerationFailure("empty_tokens", context, {
              parseError:
                "Model returned no usable token sections after normalization",
            });
            throw new AiGenerationError(
              "empty_tokens",
              "Model returned no usable tokens",
            );
          }

          return normalized;
        } catch (error) {
          if (error instanceof ZodError) {
            void logGenerationFailure("zod_validation", context, {
              zodIssues: error.issues,
              parseError: error.message,
            });
            throw new AiGenerationError("invalid_json", error.message);
          }
          throw error;
        }
      },
    });
  } catch (error) {
    if (error instanceof AiGenerationError && error.code === "upstream_error") {
      await logGenerationFailure("upstream_error", context, {
        upstreamError: error.message,
      });
    }
    throw error;
  }
}
