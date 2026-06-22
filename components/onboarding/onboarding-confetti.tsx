"use client";

import confetti from "canvas-confetti";
import { useEffect } from "react";

const COLORS = ["#5b4fe8", "#c4864a", "#ea4335", "#f5c542", "#34c759", "#ff6b9d"];
const FIRE_DELAY_MS = 480;

export function OnboardingConfetti({ active }: { active: boolean }) {
  useEffect(() => {
    if (!active) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let frameId = 0;
    let timeoutId = 0;
    let canvas: HTMLCanvasElement | null = null;
    let shoot: ReturnType<typeof confetti.create> | null = null;

    const fire = () => {
      if (cancelled) return;

      canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.position = "fixed";
      canvas.style.inset = "0";
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.pointerEvents = "none";
      canvas.style.zIndex = "100000";
      document.body.appendChild(canvas);

      shoot = confetti.create(canvas, { resize: true, useWorker: false });

      shoot({
        particleCount: 140,
        spread: 80,
        startVelocity: 42,
        origin: { x: 0.5, y: 0.55 },
        colors: COLORS,
      });

      const end = Date.now() + 3200;

      const tick = () => {
        if (cancelled || !shoot) return;

        shoot({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.62 },
          colors: COLORS,
        });
        shoot({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.62 },
          colors: COLORS,
        });

        if (Date.now() < end) {
          frameId = requestAnimationFrame(tick);
        }
      };

      frameId = requestAnimationFrame(tick);
    };

    timeoutId = window.setTimeout(fire, FIRE_DELAY_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      cancelAnimationFrame(frameId);
      shoot?.reset();
      canvas?.remove();
    };
  }, [active]);

  return null;
}
