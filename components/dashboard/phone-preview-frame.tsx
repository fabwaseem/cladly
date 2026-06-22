"use client";

import { BatteryFull, CellSignalFull, WifiHigh } from "@phosphor-icons/react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Reference mobile viewport — matches a standard iPhone logical width. */
export const PHONE_PREVIEW_REFERENCE_WIDTH = 390;

function formatStatusBarTime(date = new Date()) {
  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

function useStatusBarTime(enabled: boolean) {
  const [time, setTime] = useState(formatStatusBarTime);

  useEffect(() => {
    if (!enabled) return;
    const tick = () => setTime(formatStatusBarTime());
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [enabled]);

  return time;
}

type PhonePreviewFrameProps = {
  children: ReactNode;
  className?: string;
  variant?: "default" | "compact" | "showcase";
  blockInteraction?: boolean;
};

export function PhonePreviewFrame({
  children,
  className,
  variant = "default",
  blockInteraction = false,
}: PhonePreviewFrameProps) {
  const screenRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);
  const [minContentHeight, setMinContentHeight] = useState<number | null>(null);
  const isMinimal = variant === "compact" || variant === "showcase";
  const statusTime = useStatusBarTime(variant === "default");

  useLayoutEffect(() => {
    const screen = screenRef.current;
    if (!screen) return;

    const updateScale = () => {
      const width = screen.clientWidth;
      const height = screen.clientHeight;
      if (width > 0 && height > 0) {
        const nextScale = width / PHONE_PREVIEW_REFERENCE_WIDTH;
        setScale(nextScale);
        setMinContentHeight(height / nextScale);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(screen);
    return () => observer.disconnect();
  }, [variant]);

  return (
    <div
      className={cn(
        "phone-preview-frame",
        variant === "compact" && "phone-preview-frame--compact",
        variant === "showcase" && "phone-preview-frame--showcase",
        blockInteraction && "phone-preview-frame--blocked",
        className,
      )}
    >
      <div className="phone-preview-frame__device">
        {variant === "default" ? (
          <>
            <div
              className="phone-preview-frame__side-btn phone-preview-frame__side-btn--left-top"
              aria-hidden
            />
            <div
              className="phone-preview-frame__side-btn phone-preview-frame__side-btn--left-bottom"
              aria-hidden
            />
            <div
              className="phone-preview-frame__side-btn phone-preview-frame__side-btn--right"
              aria-hidden
            />
          </>
        ) : null}

        <div className="phone-preview-frame__screen">
          {variant === "default" ? (
            <div className="phone-preview-frame__status" aria-hidden>
              <span className="phone-preview-frame__status-time">{statusTime}</span>
              <span className="phone-preview-frame__status-icons">
                <CellSignalFull className="h-3.5 w-3.5" weight="fill" />
                <WifiHigh className="h-3.5 w-3.5" weight="bold" />
                <BatteryFull className="h-4 w-4" weight="fill" />
              </span>
            </div>
          ) : null}

          <div className="phone-preview-frame__island" aria-hidden />

          <div
            ref={screenRef}
            data-lenis-prevent
            className={cn(
              "phone-preview-screen phone-preview-frame__viewport scrollbar-none",
              isMinimal
                ? "overflow-hidden overscroll-none"
                : "overflow-y-auto overflow-x-hidden overscroll-y-contain",
            )}
          >
            <div
              className={cn(
                "phone-preview-content",
                scale === null && "invisible",
              )}
              style={
                scale !== null
                  ? {
                      width: PHONE_PREVIEW_REFERENCE_WIDTH,
                      minHeight: minContentHeight ?? undefined,
                      zoom: scale,
                    }
                  : { width: PHONE_PREVIEW_REFERENCE_WIDTH }
              }
            >
              {children}
            </div>
          </div>

          <div className="phone-preview-frame__home" aria-hidden />

          {blockInteraction ? (
            <div className="phone-preview-frame__shield" aria-hidden />
          ) : null}
        </div>
      </div>
    </div>
  );
}
