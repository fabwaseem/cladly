"use client";

import { usePathname } from "next/navigation";

import { CinematicMarketingShell } from "@/components/landing/cinematic/marketing-shell";
import { CinematicPageTransition } from "@/components/landing/cinematic/page-transition";
import { isHomePath } from "@/lib/landing/cinematic/navigation";

type MarketingLayoutWrapperProps = {
  children: React.ReactNode;
  showPricing?: boolean;
};

export function MarketingLayoutWrapper({
  children,
  showPricing = true,
}: MarketingLayoutWrapperProps) {
  const pathname = usePathname();
  const isHome = isHomePath(pathname);

  if (isHome) {
    return <CinematicPageTransition>{children}</CinematicPageTransition>;
  }

  return (
    <CinematicMarketingShell showPricing={showPricing}>
      <CinematicPageTransition>{children}</CinematicPageTransition>
    </CinematicMarketingShell>
  );
}
