import type { SeoGenerationSuggestion } from "@/lib/seo-generation/types";
import {
  aiGenerateErrorMessage,
  AiGenerateClientError,
  type AiGenerateErrorCode,
} from "@/lib/skins/ai-generate";

export async function generateSeoClient(
  profileId: string,
  instructions?: string,
): Promise<SeoGenerationSuggestion> {
  const response = await fetch("/api/profile/seo-generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profileId, instructions }),
  });

  const data = (await response.json().catch(() => ({}))) as {
    suggestion?: SeoGenerationSuggestion;
    error?: string;
    code?: string;
  };

  if (!response.ok) {
    const code = (data.code ?? data.error) as AiGenerateErrorCode;
    throw new AiGenerateClientError(code ?? "generation_failed");
  }

  if (!data.suggestion) {
    throw new AiGenerateClientError("generation_failed");
  }

  return data.suggestion;
}

export { aiGenerateErrorMessage, AiGenerateClientError };
