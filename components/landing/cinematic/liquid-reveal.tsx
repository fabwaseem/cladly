"use client";

import { useEffect, useRef } from "react";

const BRUSH_RADIUS = 143;
const DECAY = 0.016;

function drawBaseLayer(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#fffcf8");
  bg.addColorStop(0.5, "#e8e2d8");
  bg.addColorStop(1, "#f3ede4");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(18, 16, 14, 0.04)";
  const step = Math.max(48, Math.floor(w / 24));
  for (let x = 0; x < w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
}

function drawRevealLayer(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "rgba(91, 79, 232, 0.35)");
  bg.addColorStop(0.45, "rgba(196, 134, 74, 0.28)");
  bg.addColorStop(1, "rgba(255, 252, 248, 0.95)");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.72, h * 0.28, 0, w * 0.72, h * 0.28, w * 0.45);
  glow.addColorStop(0, "rgba(91, 79, 232, 0.55)");
  glow.addColorStop(1, "rgba(91, 79, 232, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  const glow2 = ctx.createRadialGradient(w * 0.2, h * 0.75, 0, w * 0.2, h * 0.75, w * 0.35);
  glow2.addColorStop(0, "rgba(196, 134, 74, 0.45)");
  glow2.addColorStop(1, "rgba(196, 134, 74, 0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, w, h);
}

export function LiquidReveal() {
  const containerRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const container = containerRef.current;
    const baseCanvas = baseRef.current;
    const canvas = canvasRef.current;
    if (!container || !baseCanvas || !canvas) return;

    const baseCtx = baseCanvas.getContext("2d");
    const ctx = canvas.getContext("2d");
    if (!baseCtx || !ctx) return;

    if (reduced) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let radius = BRUSH_RADIUS * dpr;
    let brushSize = 0;

    const cover = document.createElement("canvas");
    const coverCtx = cover.getContext("2d");
    const brush = document.createElement("canvas");
    const brushCtx = brush.getContext("2d");
    if (!coverCtx || !brushCtx) return;

    let points: { x: number; y: number }[] = [];
    let last: { x: number; y: number } | null = null;
    let idle = 0;
    let drawing = false;
    let rafId = 0;
    let animating = false;

    function scheduleTick() {
      if (animating) return;
      animating = true;
      rafId = requestAnimationFrame(tick);
    }

    function stopTick() {
      animating = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function resize() {
      const rect = container!.getBoundingClientRect();
      width = Math.floor(rect.width * dpr);
      height = Math.floor(rect.height * dpr);

      baseCanvas!.width = width;
      baseCanvas!.height = height;
      baseCanvas!.style.width = `${rect.width}px`;
      baseCanvas!.style.height = `${rect.height}px`;

      canvas!.width = width;
      canvas!.height = height;
      canvas!.style.width = `${rect.width}px`;
      canvas!.style.height = `${rect.height}px`;

      radius = BRUSH_RADIUS * dpr;
      brushSize = Math.ceil(radius * 2);
      brush.width = brushSize;
      brush.height = brushSize;

      cover.width = width;
      cover.height = height;

      drawBaseLayer(baseCtx!, width, height);
      drawRevealLayer(coverCtx!, width, height);
    }

    function stamp(x: number, y: number) {
      const c = radius;
      const diam = brushSize;

      brushCtx!.clearRect(0, 0, diam, diam);
      brushCtx!.globalCompositeOperation = "source-over";
      const grad = brushCtx!.createRadialGradient(c, c, 0, c, c, c);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.55, "rgba(255,255,255,0.82)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      brushCtx!.fillStyle = grad;
      brushCtx!.fillRect(0, 0, diam, diam);

      brushCtx!.globalCompositeOperation = "source-in";
      brushCtx!.drawImage(cover, x - c, y - c, diam, diam, 0, 0, diam, diam);

      ctx!.globalCompositeOperation = "source-over";
      ctx!.drawImage(brush, x - c, y - c);
    }

    function tick() {
      if (points.length) {
        idle = 0;
        drawing = true;
      } else {
        idle += 1;
        if (idle > 120) {
          ctx!.clearRect(0, 0, width, height);
          drawing = false;
          stopTick();
          return;
        }
      }

      const fade = drawing ? DECAY : Math.min(DECAY + idle * 0.004, 0.5);
      ctx!.globalCompositeOperation = "destination-out";
      ctx!.fillStyle = `rgba(0,0,0,${fade})`;
      ctx!.fillRect(0, 0, width, height);

      if (drawing && points.length) {
        for (const p of points) stamp(p.x, p.y);
        points = [];
      }

      rafId = requestAnimationFrame(tick);
    }

    function toCanvasSpace(clientX: number, clientY: number) {
      const rect = canvas!.getBoundingClientRect();
      return {
        x: (clientX - rect.left) * dpr,
        y: (clientY - rect.top) * dpr,
      };
    }

    function onPointerMove(e: PointerEvent) {
      scheduleTick();

      const { x, y } = toCanvasSpace(e.clientX, e.clientY);
      if (x < -radius || y < -radius || x > width + radius || y > height + radius) {
        last = null;
        return;
      }

      if (last) {
        const dx = x - last.x;
        const dy = y - last.y;
        const dist = Math.hypot(dx, dy);
        const step = Math.max(radius * 0.3, 1);
        const n = Math.min(Math.ceil(dist / step), 60);
        for (let i = 1; i <= n; i++) {
          const t = i / n;
          points.push({ x: last.x + dx * t, y: last.y + dy * t });
        }
      } else {
        points.push({ x, y });
      }
      last = { x, y };
    }

    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      stopTick();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <div ref={containerRef} className="cinema-liquid">
      <canvas ref={baseRef} className="cinema-liquid__base" aria-hidden />
      <canvas ref={canvasRef} className="cinema-liquid__canvas" aria-hidden />
    </div>
  );
}
