import "server-only";

import type {
  ChatCompletionCreateParamsNonStreaming,
  ChatCompletionMessageParam,
} from "openai/resources/chat/completions";

import { estimateModelCostUsd } from "@/lib/ai/model-pricing";
import {
  linkCreditEventToUsageLog,
  refundAiCredits,
  reserveAiCredits,
} from "@/lib/billing/ai-credits";
import type { Prisma } from "@/generated/prisma/client";
import type { AiFeatureKey } from "@/lib/billing/plans";
import { prisma } from "@/lib/prisma";

import {
  AiGenerationError,
  getOpenAIModel,
  requireOpenAIClient,
} from "./openai";

export type RunAiChatCompletionOptions<T> = {
  userId: string;
  feature: AiFeatureKey;
  creditCost: number;
  messages: ChatCompletionMessageParam[];
  metadata?: Record<string, unknown>;
  temperature?: number;
  maxCompletionTokens?: number;
  responseFormat?: ChatCompletionCreateParamsNonStreaming["response_format"];
  parse: (content: string) => T;
};

export async function runAiChatCompletion<T>(
  options: RunAiChatCompletionOptions<T>,
): Promise<T> {
  const {
    userId,
    feature,
    creditCost,
    messages,
    metadata,
    temperature = 0.7,
    maxCompletionTokens = 2048,
    responseFormat = { type: "json_object" },
    parse,
  } = options;

  const model = getOpenAIModel();
  const client = requireOpenAIClient();
  const startedAt = Date.now();

  const { eventId: chargeEventId } = await reserveAiCredits(
    userId,
    feature,
    creditCost,
  );

  let shouldRefund = true;

  const baseMetadata =
    (metadata ?? undefined) as Prisma.InputJsonValue | undefined;

  function withErrorMetadata(extra: Record<string, unknown>): Prisma.InputJsonValue {
    return {
      ...(metadata ?? {}),
      ...extra,
    } as Prisma.InputJsonValue;
  }

  async function writeErrorUsageLog(data: {
    errorCode: string;
    errorMessage: string;
    latencyMs: number;
    inputTokens?: number | null;
    outputTokens?: number | null;
    cachedInputTokens?: number | null;
    totalTokens?: number | null;
    estimatedCostUsd?: number;
    extraMetadata?: Record<string, unknown>;
  }): Promise<void> {
    try {
      await prisma.aiApiUsageLog.create({
        data: {
          userId,
          feature,
          model,
          status: "error",
          inputTokens: data.inputTokens ?? null,
          outputTokens: data.outputTokens ?? null,
          cachedInputTokens: data.cachedInputTokens ?? null,
          totalTokens: data.totalTokens ?? null,
          estimatedCostUsd: data.estimatedCostUsd ?? 0,
          creditsCharged: 0,
          latencyMs: data.latencyMs,
          errorCode: data.errorCode,
          errorMessage: data.errorMessage,
          metadata: data.extraMetadata
            ? withErrorMetadata(data.extraMetadata)
            : baseMetadata,
        },
      });
    } catch (logError) {
      console.error(
        "[ai-usage] Failed to persist error usage log:",
        logError instanceof Error ? logError.message : String(logError),
      );
    }
  }

  let completion;
  try {
    completion = await client.chat.completions.create({
      model,
      messages,
      temperature,
      max_completion_tokens: maxCompletionTokens,
      response_format: responseFormat,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "OpenAI request failed";
    const latencyMs = Date.now() - startedAt;

    await writeErrorUsageLog({
      errorCode: "upstream_error",
      errorMessage: message,
      latencyMs,
      extraMetadata: {
        stage: "openai_request",
        errorType: error instanceof Error ? error.name : "unknown",
      },
    });

    throw new AiGenerationError("upstream_error", message);
  }

  const latencyMs = Date.now() - startedAt;
  const content = completion.choices[0]?.message?.content;
  const usage = completion.usage;

  const estimatedCostUsd = estimateModelCostUsd(model, {
    inputTokens: usage?.prompt_tokens,
    outputTokens: usage?.completion_tokens,
    cachedInputTokens: usage?.prompt_tokens_details?.cached_tokens,
  });

  const baseLogData = {
    userId,
    feature,
    model,
    inputTokens: usage?.prompt_tokens ?? null,
    outputTokens: usage?.completion_tokens ?? null,
    cachedInputTokens: usage?.prompt_tokens_details?.cached_tokens ?? null,
    totalTokens: usage?.total_tokens ?? null,
    estimatedCostUsd,
    latencyMs,
    metadata: baseMetadata,
  };

  if (!content?.trim()) {
    await writeErrorUsageLog({
      errorCode: "empty_response",
      errorMessage: "Model returned no content",
      latencyMs,
      inputTokens: usage?.prompt_tokens ?? null,
      outputTokens: usage?.completion_tokens ?? null,
      cachedInputTokens: usage?.prompt_tokens_details?.cached_tokens ?? null,
      totalTokens: usage?.total_tokens ?? null,
      estimatedCostUsd,
      extraMetadata: { stage: "empty_content" },
    });
    throw new AiGenerationError("empty_response", "Model returned no content");
  }

  try {
    const parsed = parse(content);

    const usageLog = await prisma.aiApiUsageLog.create({
      data: {
        ...baseLogData,
        status: "success",
        creditsCharged: creditCost,
      },
    });

    await linkCreditEventToUsageLog(chargeEventId, usageLog.id);
    shouldRefund = false;

    return parsed;
  } catch (error) {
    const errorCode =
      error instanceof AiGenerationError ? error.code : "parse_error";
    const errorMessage =
      error instanceof Error ? error.message : "Failed to parse model output";

    await writeErrorUsageLog({
      errorCode,
      errorMessage,
      latencyMs,
      inputTokens: usage?.prompt_tokens ?? null,
      outputTokens: usage?.completion_tokens ?? null,
      cachedInputTokens: usage?.prompt_tokens_details?.cached_tokens ?? null,
      totalTokens: usage?.total_tokens ?? null,
      estimatedCostUsd,
      extraMetadata: {
        stage: "parse_or_validation",
        rawContent: content,
        errorType: error instanceof Error ? error.name : "unknown",
      },
    });
    throw error;
  } finally {
    if (shouldRefund) {
      try {
        await refundAiCredits(userId, feature, creditCost);
      } catch (refundError) {
        console.error(
          "[ai-credits] Failed to refund reserved credits:",
          refundError instanceof Error ? refundError.message : String(refundError),
        );
      }
    }
  }
}
