"use client";

import { CinematicPageTransition } from "@/components/landing/cinematic/page-transition";

export function OnboardingLayoutWrapper({ children }: { children: React.ReactNode }) {
  return <CinematicPageTransition>{children}</CinematicPageTransition>;
}
