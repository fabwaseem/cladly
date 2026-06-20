import { ScrollToTop } from "@/components/common/scroll-to-top";
import { MarketingShell } from "@/components/landing/marketing-shell";
import { isBillingEnabled } from "@/lib/billing/config";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MarketingShell showPricing={isBillingEnabled()}>
      {children}
      <ScrollToTop />
    </MarketingShell>
  );
}
