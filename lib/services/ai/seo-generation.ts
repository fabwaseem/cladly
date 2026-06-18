import "server-only";

import { ZodError } from "zod";

import { AI_CREDIT_COSTS } from "@/lib/billing/plans";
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
import { AiGenerationError, AiNotConfiguredError } from "./openai";
import { runAiChatCompletion } from "./run-chat-completion";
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
    const message =
      error instanceof Error ? error.message : "JSON.parse failed";
    throw new AiGenerationError("invalid_json", message);
  }
}

export async function generateSeoFromProfile(
  userId: string,
  context: SeoGenerationContext,
  instructions?: string,
): Promise<SeoGenerationSuggestion> {
  const userMessage = buildSeoGenerationUserMessage(context, instructions);
  const logContext: GenerationContext = {
    profileId: context.profileId,
    username: context.username,
    model: "gpt-5.4-mini",
  };

  try {
    return await runAiChatCompletion({
      userId,
      feature: "aiSeo",
      creditCost: AI_CREDIT_COSTS.aiSeo,
      temperature: 0.65,
      maxCompletionTokens: 4096,
      metadata: {
        profileId: context.profileId,
        username: context.username,
      },
      messages: [
        { role: "system", content: SEO_GENERATION_SYSTEM_PROMPT },
        { role: "user", content: userMessage },
      ],
      parse: (content) => {
        logContext.rawContent = content;

        let parsed: unknown;
        try {
          parsed = parseJsonContent(content);
        } catch (error) {
          if (error instanceof AiGenerationError && error.code === "invalid_json") {
            void logGenerationFailure("json_parse", logContext, {
              parseError: error.message,
            });
          }
          throw error;
        }

        parsed = coerceSeoAiPayload(parsed);

        try {
          const validated = seoGenerationAiResponseSchema.parse(parsed);
          return normalizeSeoGeneration(validated);
        } catch (error) {
          if (error instanceof ZodError) {
            void logGenerationFailure("zod_validation", logContext, {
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
      await logGenerationFailure("upstream_error", logContext, {
        upstreamError: error.message,
      });
    }
    throw error;
  }
}
