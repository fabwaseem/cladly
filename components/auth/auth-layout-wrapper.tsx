"use client";

import { CinematicStandaloneShell } from "@/components/standalone/cinematic-standalone-shell";

export function AuthLayoutWrapper({ children }: { children: React.ReactNode }) {
  return <CinematicStandaloneShell>{children}</CinematicStandaloneShell>;
}
