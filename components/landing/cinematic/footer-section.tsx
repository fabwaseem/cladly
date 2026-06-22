"use client";

import {
  BRAND,
  FOOTER_TAGLINE,
  SIGNUP_HREF,
  getNavItems,
} from "@/lib/landing/cinematic/constants";
import { marketingSectionHref } from "@/lib/landing/cinematic/navigation";
import { legalRoutes } from "@/lib/legal/config";

import { LogoMark } from "./icons";
import { useLanding } from "./landing-provider";
import { AnimatedLink, PillButton } from "./ui/primitives";
import { LineReveal, Reveal } from "./ui/reveal";

export function CinematicFooter() {
  const { showPricing } = useLanding();
  const navItems = getNavItems(showPricing).filter(
    (item) => item.id !== "home" && item.id !== "signup",
  );

  return (
    <footer className="cinema-footer">
      <div className="shell cinema-footer__inner">
        <div className="cinema-footer__cta">
          <LineReveal
            lineStagger={100}
            className="cinema-footer__cta-title"
            lines={["Your audience is one link away.", "Create your page today."]}
          />
          <Reveal delay={220} style="fade-up">
            <PillButton variant="light" arrow="up-right" href={SIGNUP_HREF}>
              Create your page — free
            </PillButton>
          </Reveal>
        </div>

        <Reveal delay={120} style="fade-up" className="cinema-footer__columns">
          <div>
            <p className="cinema-footer__brand">
              <LogoMark className="text-[1.25rem] text-[var(--accent)]" /> {BRAND}
            </p>
            <p className="cinema-footer__tagline">{FOOTER_TAGLINE}</p>
          </div>

          <div>
            <p className="cinema-footer__col-title">Product</p>
            <ul>
              {navItems.slice(0, 5).map((item) => (
                <li key={item.id}>
                  <AnimatedLink href={marketingSectionHref(item.id)}>
                    {item.label}
                  </AnimatedLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="cinema-footer__col-title">Company</p>
            <ul>
              <li>
                <AnimatedLink href="/blog">Blog</AnimatedLink>
              </li>
              <li>
                <AnimatedLink href={SIGNUP_HREF}>Sign up</AnimatedLink>
              </li>
              <li>
                <AnimatedLink href="/login">Log in</AnimatedLink>
              </li>
            </ul>
          </div>

          <div>
            <p className="cinema-footer__col-title">Legal</p>
            <ul>
              <li>
                <AnimatedLink href={legalRoutes.terms}>Terms</AnimatedLink>
              </li>
              <li>
                <AnimatedLink href={legalRoutes.privacy}>Privacy</AnimatedLink>
              </li>
              <li>
                <AnimatedLink href={legalRoutes.refund}>Refunds</AnimatedLink>
              </li>
            </ul>
          </div>
        </Reveal>

        <Reveal delay={200} style="fade">
          <div className="cinema-footer__legal">
            <span>© {new Date().getFullYear()} {BRAND}. All rights reserved.</span>
          </div>
        </Reveal>
      </div>
    </footer>
  );
}
