import { BillingView } from "@/components/dashboard/views/billing-view";
import { isBillingEnabled } from "@/lib/billing/config";
import { redirect } from "next/navigation";

export default function DashboardBillingPage() {
  if (!isBillingEnabled()) {
    redirect("/dashboard");
  }

  return <BillingView billingEnabledFromServer />;
}
