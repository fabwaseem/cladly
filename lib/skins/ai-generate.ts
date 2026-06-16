import type { UserSkinCustomization } from "@/lib/skins/tokens";

export type AiGenerateErrorCode =
  | "rate_limited"
  | "credits_exhausted"
  | "ai_not_configured"
  | "invalid_input"
  | "unknown_skin"
  | "generation_failed"
  | "invalid_json"
  | "empty_response"
  | "empty_tokens"
  | "upstream_error";

export class AiGenerateClientError extends Error {
  code: AiGenerateErrorCode;

  constructor(code: AiGenerateErrorCode, message?: string) {
    super(message ?? code);
    this.name = "AiGenerateClientError";
    this.code = code;
  }
}

const ERROR_MESSAGES: Record<AiGenerateErrorCode, string> = {
  rate_limited: "Too many requests — try again in an hour.",
  credits_exhausted: "You've used all AI credits for this period. Upgrade or wait until reset.",
  ai_not_configured: "AI is not configured on this server.",
  invalid_input: "Enter a description to generate a look.",
  unknown_skin: "Unknown base skin.",
  generation_failed: "Generation failed. Try a different description.",
  invalid_json: "AI returned an invalid response. Try again.",
  empty_response: "AI returned nothing. Try again.",
  empty_tokens: "AI could not build a look from that description.",
  upstream_error: "AI service error. Try again shortly.",
};

export function aiGenerateErrorMessage(code: string): string {
  return (
    ERROR_MESSAGES[code as AiGenerateErrorCode] ??
    ERROR_MESSAGES.generation_failed
  );
}

export async function generateSkinTokensClient(
  description: string,
  skinId: string,
): Promise<UserSkinCustomization> {
  const response = await fetch("/api/skins/ai-generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ description, skinId }),
  });

  const data = (await response.json().catch(() => ({}))) as {
    tokens?: UserSkinCustomization;
    error?: string;
    code?: string;
  };

  if (!response.ok) {
    const code = (data.code ?? data.error) as AiGenerateErrorCode;
    throw new AiGenerateClientError(code ?? "generation_failed");
  }

  if (!data.tokens) {
    throw new AiGenerateClientError("generation_failed");
  }

  return data.tokens;
}

/** @deprecated Use lib/services/ai/skin-generation-prompt */
export { buildSkinGenerationSystemPrompt as buildGenerationSystemPrompt } from "@/lib/services/ai/skin-generation-prompt";
export { buildSkinGenerationUserMessage as buildGenerationUserMessage } from "@/lib/services/ai/skin-generation-prompt";
