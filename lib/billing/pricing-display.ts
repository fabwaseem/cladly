import { MARKETING_PLANS } from "@/lib/billing/plans";
import type { BillingInterval } from "@/lib/billing/plans";

export function parsePlanPrice(price: string): number {
  const value = Number.parseFloat(price.replace(/[^0-9.]/g, ""));
  return Number.isFinite(value) ? value : 0;
}

export function yearlyDiscountPercent(
  monthlyPrice: string,
  yearlyPrice: string,
): number | null {
  const monthly = parsePlanPrice(monthlyPrice);
  const yearly = parsePlanPrice(yearlyPrice);
  if (monthly <= 0 || yearly <= 0) return null;

  const fullYear = monthly * 12;
  if (fullYear <= yearly) return null;

  return Math.round(((fullYear - yearly) / fullYear) * 100);
}

export function maxYearlyDiscountPercent(): number | null {
  const discounts = MARKETING_PLANS.filter((plan) => plan.priceYearly).map(
    (plan) => yearlyDiscountPercent(plan.price, plan.priceYearly!),
  );

  const valid = discounts.filter((value): value is number => value !== null);
  if (valid.length === 0) return null;

  return Math.max(...valid);
}

export function planPriceForInterval(
  monthlyPrice: string,
  yearlyPrice: string | undefined,
  interval: BillingInterval,
): { amount: string; period: string; yearlyDiscount: number | null } {
  if (interval === "yearly" && yearlyPrice) {
    return {
      amount: yearlyPrice,
      period: "year",
      yearlyDiscount: yearlyDiscountPercent(monthlyPrice, yearlyPrice),
    };
  }

  return {
    amount: monthlyPrice,
    period: "month",
    yearlyDiscount: null,
  };
}

export function formatTrialLabel(options: {
  trialDays: number;
  price: string;
  period: string;
}): string {
  return `${options.trialDays}-day free trial, then ${options.price}/${options.period}`;
}
