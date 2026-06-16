import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";

type MarketingShellProps = {
  children: React.ReactNode;
  showPricing?: boolean;
};

export function MarketingShell({
  children,
  showPricing = true,
}: MarketingShellProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar showPricing={showPricing} />
      <main className="flex-1">{children}</main>
      <Footer showPricing={showPricing} />
    </div>
  );
}
