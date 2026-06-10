"use client";

import { useEffect, useRef, useState } from "react";

const DEFAULT_THRESHOLD = 12;
const SCROLL_DELTA = 8;

export function useNavbarScroll(threshold = DEFAULT_THRESHOLD) {
  const [visible, setVisible] = useState(true);
  const lastY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    lastY.current = window.scrollY;

    const update = () => {
      const y = window.scrollY;

      if (y <= threshold) {
        setVisible(true);
      } else if (y - lastY.current > SCROLL_DELTA) {
        setVisible(false);
      } else if (lastY.current - y > SCROLL_DELTA) {
        setVisible(true);
      }

      lastY.current = y;
      ticking.current = false;
    };

    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return visible;
}
