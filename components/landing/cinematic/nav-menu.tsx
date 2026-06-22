"use client";

import Link from "next/link";
import { useEffect } from "react";

import { BRAND, SIGNUP_HREF, getDesktopNavItems } from "@/lib/landing/cinematic/constants";

import { CloseIcon, LogoMark } from "./icons";
import { useLanding } from "./landing-provider";

export function NavMenu() {
  const { navOpen, closeNav, navigate, showPricing } = useLanding();
  const navItems = getDesktopNavItems(showPricing);

  useEffect(() => {
    if (navOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [navOpen]);

  if (!navOpen) return null;

  return (
    <div className="cinema-nav" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="cinema-nav__top shell">
        <div className="cinema-nav__brand">
          <LogoMark className="text-[1.25rem] text-[var(--clad-accent)]" />
          {BRAND}
        </div>
        <button type="button" className="cinema-nav__close" onClick={closeNav}>
          <CloseIcon className="text-[0.875rem]" />
          Close
        </button>
      </div>

      <nav className="cinema-nav__main shell" aria-label="Mobile">
        <ul>
          {navItems.map((item, index) => (
            <li key={item.label} style={{ transitionDelay: `${index * 45 + 80}ms` }}>
              <button
                type="button"
                className="cinema-nav__link"
                onClick={() => {
                  closeNav();
                  navigate(item.id, "href" in item ? item.href : undefined);
                }}
              >
                <span className="cinema-nav__index">0{index + 1}</span>
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="cinema-nav__bottom shell">
        <Link href={SIGNUP_HREF} className="cinema-nav__signup" onClick={closeNav}>
          Create page
        </Link>
      </div>
    </div>
  );
}
