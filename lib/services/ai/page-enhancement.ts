import "server-only";

import { ZodError } from "zod";

import type { PageEnhancementContext } from "@/lib/page-enhancement/context";
import {
  normalizeEnhancementBlocks,
  pageEnhancementAiResponseSchema,
} from "@/lib/page-enhancement/schema";
import type { PageEnhancementSuggestion } from "@/lib/page-enhancement/types";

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
    throw new AiGenerationError("upstream_error", message);
  }

  const content = completion.choices[0]?.message?.content;
  if (!content?.trim()) {
    throw new AiGenerationError("empty_response", "Model returned no content");
  }

  let parsed: unknown;
  try {
    parsed = parseJsonContent(content);
  } catch (error) {
    throw error;
  }

  let validated;
  try {
    validated = pageEnhancementAiResponseSchema.parse(parsed);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new AiGenerationError("invalid_json", error.message);
    }
    throw error;
  }

  const { blocks } = normalizeEnhancementBlocks(validated.blocks);

  return {
    bio: validated.bio,
    blocks,
  };
}
