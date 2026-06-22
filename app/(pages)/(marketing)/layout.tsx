import { MarketingLayoutWrapper } from "@/components/landing/marketing-layout-wrapper";
import { isBillingEnabled } from "@/lib/billing/config";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MarketingLayoutWrapper showPricing={isBillingEnabled()}>
      {children}
    </MarketingLayoutWrapper>
  );
}
