export type CreditPackConfig = {
  quantity: number;
  unitPriceUsd: number;
  totalPriceUsd: number;
  priceDisplay: string;
};

const DEFAULT_CREDIT_UNIT_PRICE_USD = 0.299;
const DEFAULT_CREDIT_PACK_QUANTITY = 10;

function parsePositiveNumber(value: string | undefined): number | null {
  if (!value?.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function parsePositiveInt(value: string | undefined): number | null {
  if (!value?.trim()) return null;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export function creditPackUnitPriceUsd(): number {
  return (
    parsePositiveNumber(process.env.CREDIT_PRICE) ??
    DEFAULT_CREDIT_UNIT_PRICE_USD
  );
}

export function creditPackQuantity(): number {
  return (
    parsePositiveInt(process.env.CREDIT_PACK_QUANTITY) ??
    DEFAULT_CREDIT_PACK_QUANTITY
  );
}

export function formatCreditPackPriceUsd(amount: number): string {
  const hasCents = Math.round(amount * 100) % 100 !== 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function creditPackTotalPriceUsd(): number {
  return creditPackUnitPriceUsd() * creditPackQuantity();
}

export function creditPackPriceDisplay(): string {
  return formatCreditPackPriceUsd(creditPackTotalPriceUsd());
}

export function getCreditPackConfig(): CreditPackConfig {
  const quantity = creditPackQuantity();
  const unitPriceUsd = creditPackUnitPriceUsd();
  const totalPriceUsd = unitPriceUsd * quantity;

  return {
    quantity,
    unitPriceUsd,
    totalPriceUsd,
    priceDisplay: formatCreditPackPriceUsd(totalPriceUsd),
  };
}

/** Client-safe fallback while billing status is loading. */
export const DEFAULT_CREDIT_PACK_CONFIG: CreditPackConfig = {
  quantity: DEFAULT_CREDIT_PACK_QUANTITY,
  unitPriceUsd: DEFAULT_CREDIT_UNIT_PRICE_USD,
  totalPriceUsd: DEFAULT_CREDIT_UNIT_PRICE_USD * DEFAULT_CREDIT_PACK_QUANTITY,
  priceDisplay: formatCreditPackPriceUsd(
    DEFAULT_CREDIT_UNIT_PRICE_USD * DEFAULT_CREDIT_PACK_QUANTITY,
  ),
};
