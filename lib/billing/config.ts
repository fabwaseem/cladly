export function isBillingEnabled(): boolean {
  return process.env.BILLING_ENABLED === "true";
}

export function getAppUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}
