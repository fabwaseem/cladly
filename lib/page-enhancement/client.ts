import type { PageEnhancementSuggestion } from "@/lib/page-enhancement/types";
import {
  aiGenerateErrorMessage,
  AiGenerateClientError,
  type AiGenerateErrorCode,
} from "@/lib/skins/ai-generate";

export async function generatePageEnhancementClient(
  profileId: string,
  instructions?: string,
): Promise<PageEnhancementSuggestion> {
  const response = await fetch("/api/profile/enhance", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profileId, instructions }),
  });

  const data = (await response.json().catch(() => ({}))) as {
    suggestion?: PageEnhancementSuggestion;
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

export async function applyPageEnhancementClient(
  profileId: string,
  suggestion: PageEnhancementSuggestion,
) {
  const response = await fetch("/api/profile/enhance/apply", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      profileId,
      bio: suggestion.bio,
      blocks: suggestion.blocks,
    }),
  });

  const data = (await response.json().catch(() => ({}))) as {
    error?: string;
  };

  if (!response.ok) {
    throw new Error(data.error ?? "Failed to apply changes");
  }
}

export { aiGenerateErrorMessage, AiGenerateClientError };
