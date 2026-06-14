"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

export const CHART_HEIGHT = 224;
export const CHART_HEIGHT_COMPACT = 208;

type ChartFrameProps = {
  children?: (dimensions: { width: number; height: number }) => ReactNode;
  className?: string;
  height?: number;
  empty?: ReactNode;
  isEmpty?: boolean;
};

export function ChartFrame({
  children,
  className,
  height = CHART_HEIGHT,
  empty,
  isEmpty = false,
}: ChartFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const measure = () => {
      const { width, height: measuredHeight } = node.getBoundingClientRect();
      if (width > 0 && measuredHeight > 0) {
        setDimensions({
          width: Math.floor(width),
          height: Math.floor(measuredHeight),
        });
      }
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  if (isEmpty) {
    return (
      <div
        className={cn(
          "flex w-full min-w-0 items-center justify-center text-sm text-clad-ink-muted",
          className,
        )}
        style={{ height }}
      >
        {empty ?? "No data for this period"}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={cn("w-full min-w-0", className)}
      style={{ height }}
    >
      {dimensions && children ? children(dimensions) : null}
    </div>
  );
}
