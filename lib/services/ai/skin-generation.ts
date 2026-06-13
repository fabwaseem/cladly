import "server-only";

import { normalizeAiSkinTokens } from "@/lib/skins/ai-normalize";
import type { SkinTokens, UserSkinCustomization } from "@/lib/skins/tokens";
import { SkinTokensPartialSchema } from "@/lib/skins/tokens-schema";

import {
  buildSkinGenerationUserMessage,
  SKIN_GENERATION_SYSTEM_PROMPT,
} from "./skin-generation-prompt";
import {
  AiGenerationError,
  AiNotConfiguredError,
  getOpenAIModel,
  requireOpenAIClient,
} from "./openai";

export { AiNotConfiguredError, AiGenerationError };

function parseJsonContent(raw: string): unknown {
  const trimmed = raw.trim();
  const cleaned = trimmed
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    throw new AiGenerationError("invalid_json", "Model returned invalid JSON");
  }
}

export async function generateSkinTokensFromDescription(
  description: string,
  baseSkin: SkinTokens,
): Promise<UserSkinCustomization> {
  const client = requireOpenAIClient();
  const userMessage = buildSkinGenerationUserMessage(description, baseSkin);

  let completion;
  try {
    completion = await client.chat.completions.create({
      model: getOpenAIModel(),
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
    throw new AiGenerationError("upstream_error", message);
  }

  const content = completion.choices[0]?.message?.content;
  if (!content?.trim()) {
    throw new AiGenerationError("empty_response", "Model returned no content");
  }

  const parsed = parseJsonContent(content);
  const validated = SkinTokensPartialSchema.parse(parsed);
  const normalized = normalizeAiSkinTokens(validated);

  if (
    !normalized.colors &&
    !normalized.typography &&
    !normalized.layout &&
    !normalized.background
  ) {
    throw new AiGenerationError("empty_tokens", "Model returned no usable tokens");
  }

  return normalized;
}
