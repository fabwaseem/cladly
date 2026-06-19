import dynamic from "next/dynamic";

import { Navbar } from "@/components/landing/navbar";

const Footer = dynamic(
  () => import("@/components/landing/footer").then((m) => ({ default: m.Footer })),
  { ssr: true },
);

type MarketingShellProps = {
  children: React.ReactNode;
  showPricing?: boolean;
  isLoggedIn?: boolean;
};

export function MarketingShell({
  children,
  showPricing = true,
  isLoggedIn = false,
}: MarketingShellProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar showPricing={showPricing} isLoggedIn={isLoggedIn} />
      <main className="flex-1">{children}</main>
      <Footer showPricing={showPricing} />
    </div>
  );
}
