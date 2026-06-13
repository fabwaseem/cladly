"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export type SliderProps = {
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  id?: string;
  "aria-label"?: string;
  className?: string;
};

const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
  (
    {
      value,
      onValueChange,
      min = 0,
      max = 100,
      step = 1,
      disabled,
      id,
      "aria-label": ariaLabel,
      className,
    },
    ref,
  ) => {
    const percent = max === min ? 0 : ((value - min) / (max - min)) * 100;

    return (
      <div className={cn("relative flex h-6 w-full items-center", className)}>
        <div
          className="pointer-events-none absolute inset-x-0 h-1.5 rounded-full bg-clad-border"
          aria-hidden
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-clad-accent/80 to-clad-accent"
            style={{ width: `${percent}%` }}
          />
        </div>
        <input
          ref={ref}
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          onChange={(event) => onValueChange(Number(event.target.value))}
          className={cn(
            "relative z-10 h-6 w-full cursor-pointer appearance-none bg-transparent",
            "[&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none",
            "[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white",
            "[&::-webkit-slider-thumb]:bg-clad-accent [&::-webkit-slider-thumb]:shadow-[0_2px_8px_var(--clad-accent-glow)]",
            "[&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2",
            "[&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-clad-accent",
            "disabled:cursor-not-allowed disabled:opacity-50",
          )}
        />
      </div>
    );
  },
);
Slider.displayName = "Slider";

export { Slider };
