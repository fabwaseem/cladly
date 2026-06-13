import { BillingView } from "@/components/dashboard/views/billing-view";
import { isBillingEnabled } from "@/lib/billing/config";

export default function DashboardBillingPage() {
  return <BillingView billingEnabledFromServer={isBillingEnabled()} />;
}
