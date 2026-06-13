import type Stripe from "stripe";

/** Resolve subscription ID from a Billing invoice (parent.subscription_details). */
export function subscriptionIdFromInvoice(
  invoice: Stripe.Invoice,
): string | null {
  const fromParent = invoice.parent?.subscription_details?.subscription;
  if (typeof fromParent === "string") {
    return fromParent;
  }
  if (fromParent && typeof fromParent === "object") {
    return fromParent.id;
  }

  for (const line of invoice.lines?.data ?? []) {
    const fromLine = line.subscription;
    if (typeof fromLine === "string") {
      return fromLine;
    }
    if (fromLine && typeof fromLine === "object") {
      return fromLine.id;
    }
  }

  return null;
}

export function customerIdFromInvoice(invoice: Stripe.Invoice): string | null {
  const customer = invoice.customer;
  if (typeof customer === "string") {
    return customer;
  }
  if (customer && typeof customer === "object") {
    return customer.id;
  }
  return null;
}
