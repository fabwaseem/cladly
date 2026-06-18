import "server-only";

import { ZodError } from "zod";

import { AI_CREDIT_COSTS } from "@/lib/billing/plans";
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
import { AiGenerationError, AiNotConfiguredError } from "./openai";
import { runAiChatCompletion } from "./run-chat-completion";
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
    const message =
      error instanceof Error ? error.message : "JSON.parse failed";
    throw new AiGenerationError("invalid_json", message);
  }
}

export async function generatePageEnhancement(
  userId: string,
  context: PageEnhancementContext,
  instructions?: string,
): Promise<PageEnhancementSuggestion> {
  const userMessage = buildPageEnhancementUserMessage(context, instructions);
  const logContext: GenerationContext = {
    profileId: context.profileId ?? context.username,
    username: context.username,
    model: "gpt-5.4-mini",
  };

  try {
    return await runAiChatCompletion({
      userId,
      feature: "aiEnhance",
      creditCost: AI_CREDIT_COSTS.aiEnhance,
      temperature: 0.88,
      maxCompletionTokens: 8192,
      metadata: {
        profileId: context.profileId,
        username: context.username,
      },
      messages: [
        { role: "system", content: PAGE_ENHANCEMENT_SYSTEM_PROMPT },
        { role: "user", content: userMessage },
      ],
      parse: (content) => {
        logContext.rawContent = content;

        let parsed: unknown;
        try {
          parsed = parseJsonContent(content);
        } catch (error) {
          if (
            error instanceof AiGenerationError &&
            error.code === "invalid_json"
          ) {
            void logGenerationFailure("json_parse", logContext, {
              parseError: error.message,
            });
          }
          throw error;
        }

        parsed = coercePageEnhancementPayload(parsed);

        try {
          const validated = pageEnhancementAiResponseSchema.parse(parsed);
          const { blocks } = normalizeEnhancementBlocks(validated.blocks);
          return {
            bio: validated.bio,
            blocks,
          };
        } catch (error) {
          if (error instanceof ZodError) {
            void logGenerationFailure("zod_validation", logContext, {
              zodIssues: error.issues,
              parseError: error.message,
            });
            throw new AiGenerationError("invalid_json", error.message);
          }

          void logGenerationFailure("empty_blocks", logContext, {
            parseError:
              error instanceof Error ? error.message : "No valid blocks",
          });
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
