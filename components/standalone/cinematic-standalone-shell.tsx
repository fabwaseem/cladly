"use client";

import "@/app/styles/cinematic-landing.css";

import { CinematicPageTransition } from "@/components/landing/cinematic/page-transition";

export function CinematicStandaloneShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="cinema-landing cinema-standalone">
      <div className="cinema-standalone__glow" aria-hidden />
      <div className="cinema-standalone__body">
        <div className="shell cinema-standalone__inner">
          <CinematicPageTransition>{children}</CinematicPageTransition>
        </div>
      </div>
    </div>
  );
}
