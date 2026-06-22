"use client";

import { useEffect, type ReactNode } from "react";

import "@/app/styles/cinematic-landing.css";

import { CinematicFooter } from "./footer-section";
import { CinematicHeader, SkipLink } from "./header";
import { LandingProvider } from "./landing-provider";
import { NavMenu } from "./nav-menu";

type CinematicMarketingShellProps = {
  children: ReactNode;
  showPricing?: boolean;
};

export function CinematicMarketingShell({
  children,
  showPricing = true,
}: CinematicMarketingShellProps) {
  useEffect(() => {
    document.body.classList.add("cinema-page-active");
    return () => document.body.classList.remove("cinema-page-active");
  }, []);

  return (
    <LandingProvider showPricing={showPricing} readyOnMount>
      <div className="cinema-landing">
        <SkipLink />
        <CinematicHeader />
        <main id="main" className="cinema-marketing-main">
          {children}
        </main>
        <CinematicFooter />
        <NavMenu />
      </div>
    </LandingProvider>
  );
}
