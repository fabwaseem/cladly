import type Lenis from "lenis";

const HEADER_BUFFER_PX = 12;

let programmaticScrollLock = false;

export function isProgrammaticScrollLocked() {
  return programmaticScrollLock;
}

export function getCinemaHeaderOffset() {
  const header = document.querySelector<HTMLElement>(".cinema-header");
  if (!header) return 96;
  return Math.ceil(header.getBoundingClientRect().height + HEADER_BUFFER_PX);
}

function getMaxScrollY() {
  return Math.max(
    document.documentElement.scrollHeight - window.innerHeight,
    document.body.scrollHeight - window.innerHeight,
    0,
  );
}

function getSectionTargetY(id: string) {
  const el = document.getElementById(id);
  if (!el) return null;

  const headerOffset = getCinemaHeaderOffset();
  const y = el.getBoundingClientRect().top + window.scrollY - headerOffset;
  return Math.max(0, Math.min(y, getMaxScrollY()));
}

function correctSectionPosition(id: string, lenis: Lenis) {
  const el = document.getElementById(id);
  if (!el) return;

  const headerOffset = getCinemaHeaderOffset();
  const drift = el.getBoundingClientRect().top - headerOffset;
  if (Math.abs(drift) < 2) return;

  const next = Math.max(0, Math.min(lenis.actualScroll + drift, getMaxScrollY()));
  lenis.scrollTo(next, { immediate: true, force: true });
}

export function scrollToCinemaSection(id: string, lenis: Lenis | null) {
  const el = document.getElementById(id);
  if (!el || !lenis) return false;

  programmaticScrollLock = true;
  lenis.resize();

  const headerOffset = getCinemaHeaderOffset();
  const previousMargin = el.style.scrollMarginTop;
  el.style.scrollMarginTop = `${headerOffset}px`;

  const finish = () => {
    correctSectionPosition(id, lenis);
    lenis.resize();
    el.style.scrollMarginTop = previousMargin;
    programmaticScrollLock = false;
  };

  const targetY = getSectionTargetY(id);
  if (targetY === null) {
    programmaticScrollLock = false;
    return false;
  }

  lenis.scrollTo(targetY, {
    duration: 0.85,
    lock: true,
    force: true,
    onComplete: finish,
  });

  const nextHash = id === "home" ? "" : `#${id}`;
  const nextUrl = nextHash ? `/${nextHash}` : "/";
  if (`${window.location.pathname}${window.location.hash}` !== nextUrl) {
    history.replaceState(null, "", nextUrl);
  }

  return true;
}

export const PENDING_SECTION_KEY = "cinema-pending-section";

export function setPendingCinemaSection(id: string) {
  sessionStorage.setItem(PENDING_SECTION_KEY, id);
}

export function consumePendingCinemaSection() {
  const id = sessionStorage.getItem(PENDING_SECTION_KEY);
  if (!id) return null;
  sessionStorage.removeItem(PENDING_SECTION_KEY);
  return id;
}

export function runWhenSectionReady(
  id: string,
  lenis: Lenis | null,
  attempt = 0,
) {
  if (!lenis) return;

  const el = document.getElementById(id);
  if (!el) {
    if (attempt < 12) {
      window.setTimeout(() => runWhenSectionReady(id, lenis, attempt + 1), 100);
    }
    return;
  }

  lenis.resize();
  scrollToCinemaSection(id, lenis);

  if (attempt < 4) {
    window.setTimeout(() => {
      if (!lenis) return;
      correctSectionPosition(id, lenis);
      lenis.resize();
    }, 450 + attempt * 150);
  }
}
