"use client";

import { Eye, EyeSlash, Warning } from "@phosphor-icons/react";
import * as React from "react";

import { calculatePasswordStrength, type PasswordStrengthLevel } from "@/lib/auth/password-strength";
import { cn } from "@/lib/utils";

const STRENGTH_SEGMENT_COLORS: Record<
  Exclude<PasswordStrengthLevel, "empty">,
  string
> = {
  weak: "bg-clad-error",
  fair: "bg-clad-warning",
  good: "bg-clad-accent",
  strong: "bg-clad-success",
};

const STRENGTH_LABEL_COLORS: Record<
  Exclude<PasswordStrengthLevel, "empty">,
  string
> = {
  weak: "text-clad-error",
  fair: "text-clad-warning",
  good: "text-clad-accent",
  strong: "text-clad-success",
};

export interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  showStrength?: boolean;
}

function readCapsLock(event: React.KeyboardEvent | React.FocusEvent<HTMLInputElement>) {
  if (!("getModifierState" in event.nativeEvent)) {
    return false;
  }

  return event.nativeEvent.getModifierState("CapsLock");
}

const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    {
      className,
      showStrength = false,
      onChange,
      onKeyDown,
      onKeyUp,
      onFocus,
      onBlur,
      value,
      defaultValue,
      ...props
    },
    ref,
  ) => {
    const [visible, setVisible] = React.useState(false);
    const [capsLockOn, setCapsLockOn] = React.useState(false);
    const [focused, setFocused] = React.useState(false);
    const [internalValue, setInternalValue] = React.useState(
      () => (defaultValue !== undefined ? String(defaultValue) : ""),
    );

    const isControlled = value !== undefined;
    const currentValue = isControlled ? String(value) : internalValue;
    const strength =
      showStrength && currentValue.length > 0
        ? calculatePasswordStrength(currentValue)
        : null;

    function handleCapsLock(event: React.KeyboardEvent | React.FocusEvent<HTMLInputElement>) {
      setCapsLockOn(readCapsLock(event));
    }

    return (
      <div className="space-y-2">
        <div className="relative">
          <input
            type={visible ? "text" : "password"}
            className={cn(
              "flex h-12 w-full rounded-clad-md border border-clad-border-strong bg-clad-surface px-4 pr-11 text-sm text-clad-ink transition-colors placeholder:text-clad-ink-muted focus-visible:border-clad-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-clad-accent/15 disabled:cursor-not-allowed disabled:opacity-50",
              className,
            )}
            ref={ref}
            value={value}
            defaultValue={defaultValue}
            onChange={(event) => {
              if (!isControlled) {
                setInternalValue(event.target.value);
              }
              onChange?.(event);
            }}
            onKeyDown={(event) => {
              handleCapsLock(event);
              onKeyDown?.(event);
            }}
            onKeyUp={(event) => {
              handleCapsLock(event);
              onKeyUp?.(event);
            }}
            onFocus={(event) => {
              setFocused(true);
              handleCapsLock(event);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              setFocused(false);
              onBlur?.(event);
            }}
            {...props}
          />

          <button
            type="button"
            tabIndex={-1}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            onClick={() => setVisible((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-clad-ink-muted transition-colors hover:bg-clad-surface-2 hover:text-clad-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clad-accent/40"
          >
            {visible ? (
              <EyeSlash className="size-4.5" weight="duotone" />
            ) : (
              <Eye className="size-4.5" weight="duotone" />
            )}
          </button>
        </div>

        {capsLockOn && focused ? (
          <p
            role="status"
            className="flex items-center gap-1.5 text-xs font-medium text-clad-warning"
          >
            <Warning className="size-3.5 shrink-0" weight="fill" />
            Caps Lock is on
          </p>
        ) : null}

        {strength ? (
          <div className="space-y-1.5" aria-live="polite">
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-1 gap-1">
                {[1, 2, 3, 4].map((segment) => (
                  <span
                    key={segment}
                    className={cn(
                      "h-1 flex-1 rounded-full bg-clad-surface-2 transition-colors",
                      segment <= strength.segments &&
                        STRENGTH_SEGMENT_COLORS[
                          strength.level as Exclude<PasswordStrengthLevel, "empty">
                        ],
                    )}
                  />
                ))}
              </div>
              <span
                className={cn(
                  "shrink-0 text-xs font-semibold",
                  STRENGTH_LABEL_COLORS[
                    strength.level as Exclude<PasswordStrengthLevel, "empty">
                  ],
                )}
              >
                {strength.label}
              </span>
            </div>

            {strength.hints.length > 0 ? (
              <p className="text-xs text-clad-ink-muted">{strength.hints.join(" · ")}</p>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  },
);
PasswordInput.displayName = "PasswordInput";

export { PasswordInput };
