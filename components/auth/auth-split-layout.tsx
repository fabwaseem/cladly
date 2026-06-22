"use client";

import "@/app/styles/cinematic-landing.css";

import { Logo } from "@/components/common/logo";
import { CinematicPageTransition } from "@/components/landing/cinematic/page-transition";

export function AuthSplitLayout({ children }: { children: React.ReactNode }) {
  return (
    <CinematicPageTransition className="auth-split cinema-landing">
      <div className="auth-split__form">
        <div className="auth-split__brand">
          <Logo size="md" />
        </div>
        <div className="auth-split__form-center">{children}</div>
      </div>
      <aside className="auth-split__visual" aria-hidden />
    </CinematicPageTransition>
  );
}
