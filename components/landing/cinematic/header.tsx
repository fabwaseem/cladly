"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useState } from "react";

import { BRAND, SIGNUP_HREF, getDesktopNavItems } from "@/lib/landing/cinematic/constants";
import { isHomePath } from "@/lib/landing/cinematic/navigation";
import { cn } from "@/lib/utils";

import { GridIcon, LogoMark } from "./icons";
import { useLanding } from "./landing-provider";
import { HoverSpring } from "./ui/hover-spring";

const SCROLL_INTENT_THRESHOLD = 2;
const TOP_REVEAL_OFFSET = 72;

export function CinematicHeader() {
  const {
    scrollTo,
    navigate,
    openNav,
    showPricing,
    navOpen,
    subscribeScroll,
    subscribeScrollIntent,
  } = useLanding();
  const pathname = usePathname();
  const isHome = isHomePath(pathname);
  const navItems = getDesktopNavItems(showPricing);
  const [entered, setEntered] = useState(false);
  const [revealed, setRevealed] = useState(true);

  useLayoutEffect(() => {
    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(() => setEntered(true));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    function applyScrollIntent(deltaY: number) {
      if (navOpen) return;
      if (Math.abs(deltaY) < SCROLL_INTENT_THRESHOLD) return;
      if (deltaY > 0) setRevealed(false);
      else setRevealed(true);
    }

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      applyScrollIntent(e.deltaY);
    };

    window.addEventListener("wheel", onWheel, { passive: true, capture: true });
    const unsubscribeIntent = subscribeScrollIntent(applyScrollIntent);

    return () => {
      window.removeEventListener("wheel", onWheel, { capture: true });
      unsubscribeIntent();
    };
  }, [navOpen, subscribeScrollIntent]);

  useEffect(() => {
    return subscribeScroll((currentY) => {
      if (navOpen) return;
      if (!Number.isFinite(currentY)) return;
      if (currentY <= TOP_REVEAL_OFFSET) setRevealed(true);
    });
  }, [navOpen, subscribeScroll]);

  const showHeader = navOpen || revealed;

  return (
    <header
      className={cn(
        "cinema-header",
        entered && "cinema-header--entered",
        showHeader ? "cinema-header--revealed" : "cinema-header--hidden",
      )}
    >
      <div className="cinema-header__inner shell">
        <HoverSpring
          className="cinema-header__brand"
          from={{ transform: "scale(1)" }}
          to={{ transform: "scale(1.04)" }}
        >
          {isHome ? (
            <button
              type="button"
              onClick={() => scrollTo("home")}
              className="cinema-header__brand-btn"
            >
              <LogoMark className="text-[1.25rem] text-[var(--accent)]" />
              {BRAND}
            </button>
          ) : (
            <Link href="/" className="cinema-header__brand-btn">
              <LogoMark className="text-[1.25rem] text-[var(--accent)]" />
              {BRAND}
            </Link>
          )}
        </HoverSpring>

        <nav className="cinema-header__nav" aria-label="Primary">
          <ul>
            {navItems.map((item) => (
              <li key={item.label}>
                <HoverSpring from={{ translateY: 0 }} to={{ translateY: -2 }} tension={320} friction={22}>
                  <button
                    type="button"
                    className="cinema-header__nav-link"
                    aria-current={item.id === "home" ? "page" : undefined}
                    onClick={() =>
                      navigate(item.id, "href" in item ? item.href : undefined)
                    }
                  >
                    {item.label}
                  </button>
                </HoverSpring>
              </li>
            ))}
          </ul>
        </nav>

        <div className="cinema-header__actions">
          <Link href={SIGNUP_HREF} className="cinema-header__signup">
            Create page
          </Link>

          <button type="button" className="cinema-header__menu-btn" onClick={openNav} aria-label="Open menu">
            <HoverSpring from={{ transform: "scale(1)" }} to={{ transform: "scale(1.05)" }}>
              <span className="cinema-header__menu-inner">
                <GridIcon className="text-[0.875rem]" />
                <span className="cinema-header__menu-label">Menu</span>
              </span>
            </HoverSpring>
          </button>
        </div>
      </div>
    </header>
  );
}

export function SkipLink() {
  return (
    <Link href="#main" className="cinema-skip-link">
      Skip to content
    </Link>
  );
}
