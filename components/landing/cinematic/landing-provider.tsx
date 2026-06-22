"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { isHomePath } from "@/lib/landing/cinematic/navigation";
import {
  consumePendingCinemaSection,
  isProgrammaticScrollLocked,
  runWhenSectionReady,
  scrollToCinemaSection,
  setPendingCinemaSection,
} from "@/lib/landing/cinematic/scroll";

type ScrollListener = (scrollY: number) => void;
type ScrollIntentListener = (deltaY: number) => void;

type LandingContextValue = {
  ready: boolean;
  showPricing: boolean;
  navOpen: boolean;
  openNav: () => void;
  closeNav: () => void;
  navigate: (id: string, href?: string) => void;
  scrollTo: (id: string) => void;
  stopScroll: () => void;
  startScroll: () => void;
  subscribeScroll: (listener: ScrollListener) => () => void;
  subscribeScrollIntent: (listener: ScrollIntentListener) => () => void;
};

const LandingContext = createContext<LandingContextValue | null>(null);

export function useLanding() {
  const ctx = useContext(LandingContext);
  if (!ctx) throw new Error("useLanding must be used within LandingProvider");
  return ctx;
}

function applyAdaptiveGrid() {
  const FONT_BASE = 16;
  const baseWidth = 1920;
  const coef = 0.6666;
  const w = window.innerWidth;
  const widthReduction = ((baseWidth - w) / baseWidth) * 100;
  const size = FONT_BASE - (FONT_BASE * (widthReduction * coef)) / 100;
  if (size > FONT_BASE) {
    document.documentElement.style.fontSize = `${size}px`;
  } else {
    document.documentElement.style.removeProperty("font-size");
  }
}

export function LandingProvider({
  children,
  showPricing = true,
  readyOnMount = true,
}: {
  children: ReactNode;
  showPricing?: boolean;
  readyOnMount?: boolean;
}) {
  const [ready] = useState(readyOnMount);
  const [navOpen, setNavOpen] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);
  const scrollYRef = useRef(0);
  const scrollListenersRef = useRef<Set<ScrollListener>>(new Set());
  const scrollIntentListenersRef = useRef<Set<ScrollIntentListener>>(new Set());
  const router = useRouter();
  const pathname = usePathname();

  const subscribeScroll = useCallback((listener: ScrollListener) => {
    scrollListenersRef.current.add(listener);
    const lenis = lenisRef.current;
    listener(lenis?.scroll ?? scrollYRef.current);
    return () => {
      scrollListenersRef.current.delete(listener);
    };
  }, []);

  const subscribeScrollIntent = useCallback((listener: ScrollIntentListener) => {
    scrollIntentListenersRef.current.add(listener);
    return () => {
      scrollIntentListenersRef.current.delete(listener);
    };
  }, []);

  const resizeScroll = useCallback(() => {
    lenisRef.current?.resize();
  }, []);

  const stopScroll = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const startScroll = useCallback(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    lenis.start();
    lenis.resize();
  }, []);

  const scrollTo = useCallback((id: string) => {
    scrollToCinemaSection(id, lenisRef.current);
  }, []);

  const openNav = useCallback(() => {
    setNavOpen(true);
    stopScroll();
  }, [stopScroll]);

  const closeNav = useCallback(() => {
    setNavOpen(false);
    startScroll();
  }, [startScroll]);

  const navigate = useCallback(
    (id: string, href?: string) => {
      if (href) {
        router.push(href, { scroll: false });
        return;
      }
      closeNav();
      if (isHomePath(pathname)) {
        scrollTo(id);
        return;
      }
      setPendingCinemaSection(id);
      router.push("/", { scroll: false });
    },
    [closeNav, pathname, router, scrollTo],
  );

  useEffect(() => {
    if (!ready) return;

    const pending = consumePendingCinemaSection();
    if (pending) {
      runWhenSectionReady(pending, lenisRef.current);
      return;
    }

    const hash = window.location.hash.slice(1);
    if (hash && document.getElementById(hash)) {
      runWhenSectionReady(hash, lenisRef.current);
      return;
    }

    if (!isHomePath(pathname) || window.location.hash) return;

    lenisRef.current?.scrollTo(0, { immediate: true });
  }, [pathname, ready]);

  useEffect(() => {
    if (!ready) return;

    function onHashChange() {
      const hash = window.location.hash.slice(1);
      if (!hash) return;
      runWhenSectionReady(hash, lenisRef.current);
    }

    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [ready]);

  useLayoutEffect(() => {
    applyAdaptiveGrid();
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const lenis = new Lenis({
      lerp: reducedMotion ? 1 : 0.09,
      smoothWheel: !reducedMotion,
      syncTouch: !reducedMotion,
      touchMultiplier: 1.1,
      wheelMultiplier: 0.95,
      autoResize: true,
      content: document.body,
      prevent: (node) => Boolean(node.closest(".phone-preview-screen")),
    });
    lenisRef.current = lenis;
    scrollYRef.current = lenis.scroll;
    scrollListenersRef.current.forEach((listener) => listener(lenis.scroll));

    lenis.on("scroll", () => {
      scrollYRef.current = lenis.scroll;
      scrollListenersRef.current.forEach((listener) => listener(lenis.scroll));
    });

    lenis.on("virtual-scroll", ({ deltaY }) => {
      scrollIntentListenersRef.current.forEach((listener) => listener(deltaY));
    });

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    const onResize = () => {
      applyAdaptiveGrid();
      lenis.resize();
    };
    window.addEventListener("resize", onResize);

    let lastContentHeight = document.body.scrollHeight;
    let resizeDebounceId = 0;
    const contentObserver = new ResizeObserver(() => {
      if (isProgrammaticScrollLocked()) return;
      const nextHeight = document.body.scrollHeight;
      if (Math.abs(nextHeight - lastContentHeight) < 2) return;
      lastContentHeight = nextHeight;
      window.clearTimeout(resizeDebounceId);
      resizeDebounceId = window.setTimeout(() => {
        lenis.resize();
      }, 200);
    });
    contentObserver.observe(document.body);

    const onLoad = () => lenis.resize();
    window.addEventListener("load", onLoad);
    document.fonts?.ready.then(() => lenis.resize());

    const resizeTimer = window.setTimeout(() => lenis.resize(), 400);

    return () => {
      window.clearTimeout(resizeDebounceId);
      window.clearTimeout(resizeTimer);
      cancelAnimationFrame(rafId);
      contentObserver.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onLoad);
      lenis.destroy();
      lenisRef.current = null;
      document.documentElement.style.removeProperty("font-size");
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    resizeScroll();
  }, [ready, resizeScroll]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && navOpen) closeNav();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeNav, navOpen]);

  const value = useMemo(
    () => ({
      ready,
      showPricing,
      navOpen,
      openNav,
      closeNav,
      navigate,
      scrollTo,
      stopScroll,
      startScroll,
      subscribeScroll,
      subscribeScrollIntent,
    }),
    [
      ready,
      showPricing,
      navOpen,
      openNav,
      closeNav,
      navigate,
      scrollTo,
      stopScroll,
      startScroll,
      subscribeScroll,
      subscribeScrollIntent,
    ],
  );

  return (
    <LandingContext.Provider value={value}>{children}</LandingContext.Provider>
  );
}
