export type ModelTokenUsage = {
  inputTokens?: number | null;
  outputTokens?: number | null;
  cachedInputTokens?: number | null;
};

export type ModelPricing = {
  inputPerMillion: number;
  outputPerMillion: number;
  cachedInputPerMillion?: number;
};

/** USD per 1M tokens — https://developers.openai.com/api/docs/models/gpt-5.4-mini */
const MODEL_PRICING: Record<string, ModelPricing> = {
  "gpt-5.4-mini": {
    inputPerMillion: 0.75,
    outputPerMillion: 4.5,
    cachedInputPerMillion: 0.075,
  },
  "gpt-5.4-mini-2026-03-17": {
    inputPerMillion: 0.75,
    outputPerMillion: 4.5,
    cachedInputPerMillion: 0.075,
  },
  "gpt-4o-mini": {
    inputPerMillion: 0.15,
    outputPerMillion: 0.6,
  },
};

export function getModelPricing(model: string): ModelPricing | null {
  const normalized = model.trim().toLowerCase();
  if (MODEL_PRICING[normalized]) {
    return MODEL_PRICING[normalized];
  }

  const prefix = Object.keys(MODEL_PRICING).find((key) => normalized.startsWith(key));
  return prefix ? MODEL_PRICING[prefix] : null;
}

export function estimateModelCostUsd(
  model: string,
  usage: ModelTokenUsage,
): number {
  const pricing = getModelPricing(model);
  if (!pricing) {
    return 0;
  }

  const inputTokens = usage.inputTokens ?? 0;
  const outputTokens = usage.outputTokens ?? 0;
  const cachedInputTokens = usage.cachedInputTokens ?? 0;
  const uncachedInputTokens = Math.max(0, inputTokens - cachedInputTokens);

  const inputRate =
    pricing.cachedInputPerMillion ?? pricing.inputPerMillion;
  const inputCost =
    (uncachedInputTokens / 1_000_000) * pricing.inputPerMillion +
    (cachedInputTokens / 1_000_000) * inputRate;
  const outputCost = (outputTokens / 1_000_000) * pricing.outputPerMillion;

  return Math.round((inputCost + outputCost) * 1_000_000) / 1_000_000;
}
