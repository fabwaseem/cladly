"use client";

import { useEffect } from "react";

import "@/app/styles/cinematic-landing.css";
import "@/app/styles/skins.css";

import { AboutSection, CreateBand } from "./about-section";
import {
  EmbeddedSections,
  HowItWorksSection,
  PlatformSection,
} from "./extra-sections";
import { CinematicFooter } from "./footer-section";
import { CinematicHeader, SkipLink } from "./header";
import { HeroSection } from "./hero-section";
import { LandingProvider } from "./landing-provider";
import { NavMenu } from "./nav-menu";
import { PageLoader } from "./page-loader";
import { FeaturesSection, SkinsSection } from "./sections";

export function CinematicLanding({
  aiEnabled = true,
  billingEnabled = true,
}: {
  aiEnabled?: boolean;
  billingEnabled?: boolean;
}) {
  useEffect(() => {
    document.body.classList.add("cinema-page-active");
    return () => document.body.classList.remove("cinema-page-active");
  }, []);

  return (
    <LandingProvider showPricing={billingEnabled}>
      <div className="cinema-landing">
        <PageLoader />
        <SkipLink />
        <CinematicHeader />
        <main id="main">
          <HeroSection />
          <PlatformSection />
          <AboutSection />
          <CreateBand />
          <FeaturesSection />
          <SkinsSection />
          <HowItWorksSection />
          <EmbeddedSections
            aiEnabled={aiEnabled}
            billingEnabled={billingEnabled}
          />
        </main>
        <CinematicFooter />
        <NavMenu />
      </div>
    </LandingProvider>
  );
}
