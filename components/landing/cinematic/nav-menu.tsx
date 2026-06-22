"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";

import { BRAND, SIGNUP_HREF, getDesktopNavItems } from "@/lib/landing/cinematic/constants";
import { cn } from "@/lib/utils";

import { CloseIcon, LogoMark } from "./icons";
import { useLanding } from "./landing-provider";

export function NavMenu() {
  const { navOpen, closeNav, navigate, showPricing } = useLanding();
  const navItems = getDesktopNavItems(showPricing);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!navOpen) {
      setVisible(false);
      return;
    }

    document.body.style.overflow = "hidden";

    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(() => setVisible(true));
    });

    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = "";
    };
  }, [navOpen]);

  if (!mounted || !navOpen) return null;

  return createPortal(
    <div className="cinema-landing cinema-nav-portal">
      <div
        className={cn("cinema-nav", visible && "cinema-nav--visible")}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        data-lenis-prevent
      >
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
              <li
                key={item.label}
                style={{ "--nav-item-delay": `${index * 45 + 80}ms` } as CSSProperties}
              >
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
    </div>,
    document.body,
  );
}
