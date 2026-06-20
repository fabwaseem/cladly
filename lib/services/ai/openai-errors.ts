export function formatOpenAiUpstreamError(error: unknown): string {
  if (error instanceof Error) {
    const apiError = error as Error & {
      status?: number;
      code?: string;
      error?: { message?: string; type?: string; code?: string };
    };

    const nested = apiError.error?.message;
    if (nested) {
      return nested;
    }

    if (apiError.message) {
      return apiError.message;
    }
  }

  return "OpenAI request failed";
}
