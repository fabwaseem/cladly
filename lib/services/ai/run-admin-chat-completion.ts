import "server-only";

import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

import { estimateModelCostUsd } from "@/lib/ai/model-pricing";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

import {
  AiGenerationError,
  getOpenAIModel,
  requireOpenAIClient,
} from "./openai";
import { formatOpenAiUpstreamError } from "./openai-errors";

export type RunAdminAiChatCompletionOptions<T> = {
  adminUserId: string;
  feature: string;
  messages: ChatCompletionMessageParam[];
  metadata?: Record<string, unknown>;
  temperature?: number;
  maxCompletionTokens?: number;
  parse: (content: string) => T;
};

export async function runAdminAiChatCompletion<T>(
  options: RunAdminAiChatCompletionOptions<T>,
): Promise<T> {
  const {
    adminUserId,
    feature,
    messages,
    metadata,
    temperature = 0.7,
    maxCompletionTokens = 8192,
    parse,
  } = options;

  const model = getOpenAIModel();
  const client = requireOpenAIClient();
  const startedAt = Date.now();

  let completion;
  try {
    completion = await client.chat.completions.create({
      model,
      messages,
      temperature,
      max_completion_tokens: maxCompletionTokens,
      response_format: { type: "json_object" },
    });
  } catch (error) {
    const message = formatOpenAiUpstreamError(error);
    const latencyMs = Date.now() - startedAt;

    try {
      await prisma.aiApiUsageLog.create({
        data: {
          userId: adminUserId,
          feature,
          model,
          status: "error",
          estimatedCostUsd: 0,
          creditsCharged: 0,
          latencyMs,
          errorCode: "upstream_error",
          errorMessage: message,
          metadata: (metadata ?? undefined) as Prisma.InputJsonValue | undefined,
        },
      });
    } catch (logError) {
      console.error("[admin-ai] Failed to log upstream error:", logError);
    }

    console.error(`[admin-ai/${feature}] upstream_error:`, message);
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

  if (!content?.trim()) {
    throw new AiGenerationError("empty_response", "Model returned no content");
  }

  let parsed: T;
  try {
    parsed = parse(content);
  } catch (error) {
    const errorCode =
      error instanceof AiGenerationError ? error.code : "parse_error";
    const errorMessage =
      error instanceof Error ? error.message : "Failed to parse model output";

    await prisma.aiApiUsageLog.create({
      data: {
        userId: adminUserId,
        feature,
        model,
        status: "error",
        inputTokens: usage?.prompt_tokens ?? null,
        outputTokens: usage?.completion_tokens ?? null,
        cachedInputTokens: usage?.prompt_tokens_details?.cached_tokens ?? null,
        totalTokens: usage?.total_tokens ?? null,
        estimatedCostUsd,
        creditsCharged: 0,
        latencyMs,
        errorCode,
        errorMessage,
        metadata: {
          ...(metadata ?? {}),
          rawContent: content,
        } as Prisma.InputJsonValue,
      },
    });

    throw error;
  }

  await prisma.aiApiUsageLog.create({
    data: {
      userId: adminUserId,
      feature,
      model,
      status: "success",
      inputTokens: usage?.prompt_tokens ?? null,
      outputTokens: usage?.completion_tokens ?? null,
      cachedInputTokens: usage?.prompt_tokens_details?.cached_tokens ?? null,
      totalTokens: usage?.total_tokens ?? null,
      estimatedCostUsd,
      creditsCharged: 0,
      latencyMs,
      metadata: (metadata ?? undefined) as Prisma.InputJsonValue | undefined,
    },
  });

  return parsed;
}
