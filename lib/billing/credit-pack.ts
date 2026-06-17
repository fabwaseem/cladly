export function creditPackPriceIdFromEnv(): string | undefined {
  return process.env.PADDLE_PRICE_CREDIT_PACK?.trim() || undefined;
}

export function isCreditPackPriceId(priceId: string): boolean {
  const configured = creditPackPriceIdFromEnv();
  return Boolean(configured && configured === priceId);
}

export function isCreditPackConfigured(): boolean {
  const priceId = creditPackPriceIdFromEnv();
  return Boolean(priceId?.startsWith("pri_"));
}

/** Line-item price IDs from a Paddle transaction payload (webhook/API shape). */
export function priceIdsFromTransaction(
  transaction: Record<string, unknown>,
): string[] {
  const items = transaction.items;
  if (!Array.isArray(items)) return [];

  return items
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const price = (item as { price?: { id?: string } }).price;
      return price?.id ?? null;
    })
    .filter((id): id is string => Boolean(id));
}

export function transactionIncludesCreditPack(
  transaction: Record<string, unknown>,
): boolean {
  return priceIdsFromTransaction(transaction).some((id) =>
    isCreditPackPriceId(id),
  );
}
