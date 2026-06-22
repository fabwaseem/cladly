"use client";

import { forwardRef } from "react";

import { cn } from "@/lib/utils";

export type UsernameInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "autoCapitalize" | "autoCorrect" | "spellCheck"
> & {
  error?: string | null;
  suggestions?: string[];
  onSelectSuggestion?: (username: string) => void;
};

export const UsernameInput = forwardRef<HTMLInputElement, UsernameInputProps>(
  function UsernameInput(
    {
      className,
      id,
      error,
      suggestions = [],
      onSelectSuggestion,
      onChange,
      ...props
    },
    ref,
  ) {
    const hasError = Boolean(error);
    const showSuggestions = hasError && suggestions.length > 0;

    return (
      <div className={cn("username-input", className)}>
        <div
          className={cn(
            "username-input__shell",
            hasError && "username-input__shell--error",
          )}
        >
          <span className="username-input__prefix">cladly.bio</span>
          <span className="username-input__slash" aria-hidden>
            /
          </span>
          <input
            {...props}
            ref={ref}
            id={id}
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            onChange={onChange}
            className="username-input__field"
            aria-invalid={hasError}
            aria-describedby={
              hasError ? `${id ?? "username"}-error` : undefined
            }
          />
        </div>

        {hasError ? (
          <p
            id={`${id ?? "username"}-error`}
            className="username-input__error"
            role="alert"
          >
            {error}
          </p>
        ) : null}

        {showSuggestions ? (
          <div className="username-input__suggestions" role="list">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                role="listitem"
                className="username-input__suggestion"
                onClick={() => onSelectSuggestion?.(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    );
  },
);
