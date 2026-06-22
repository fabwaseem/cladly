"use client";

import "@/app/styles/cinematic-landing.css";

export function CinematicStandaloneShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="cinema-landing cinema-standalone">
      <div className="cinema-standalone__glow" aria-hidden />
      <div className="cinema-standalone__body">
        <div className="shell cinema-standalone__inner">{children}</div>
      </div>
    </div>
  );
}
