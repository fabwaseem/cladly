"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import {
  buildEmailSuggestion,
  filterEmailProviders,
  parseEmailForSuggestions,
  type EmailProvider,
} from "@/lib/email/providers";
import { cn } from "@/lib/utils";

export type EmailInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "autoComplete"
> & {
  inputClassName?: string;
};

function mergeRefs<T>(...refs: Array<React.Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") {
        ref(node);
      } else {
        (ref as React.MutableRefObject<T | null>).current = node;
      }
    }
  };
}

export const EmailInput = forwardRef<HTMLInputElement, EmailInputProps>(
  function EmailInput(
    {
      className,
      inputClassName,
      id,
      value,
      defaultValue,
      onChange,
      onBlur,
      onKeyDown,
      disabled,
      ...props
    },
    ref,
  ) {
    const listboxId = useId();
    const rootRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(0);
    const [suggestions, setSuggestions] = useState<EmailProvider[]>([]);
    const [localPart, setLocalPart] = useState("");

    const updateSuggestions = useCallback((nextValue: string) => {
      const { local, domainQuery } = parseEmailForSuggestions(nextValue);

      if (domainQuery === null) {
        setSuggestions([]);
        setIsOpen(false);
        setHighlightedIndex(0);
        return;
      }

      const matches = filterEmailProviders(domainQuery);
      setLocalPart(local);
      setSuggestions(matches);
      setHighlightedIndex(0);
      setIsOpen(matches.length > 0);
    }, []);

    const applySuggestion = useCallback(
      (provider: EmailProvider) => {
        const input = inputRef.current;
        if (!input) return;

        const nextValue = buildEmailSuggestion(localPart, provider.domain);
        input.value = nextValue;

        const event = new Event("input", { bubbles: true });
        input.dispatchEvent(event);

        onChange?.({
          target: input,
          currentTarget: input,
          type: "change",
        } as React.ChangeEvent<HTMLInputElement>);

        setIsOpen(false);
        setSuggestions([]);
        setHighlightedIndex(0);
        input.focus();
      },
      [localPart, onChange],
    );

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      updateSuggestions(event.target.value);
      onChange?.(event);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (!isOpen || suggestions.length === 0) {
        onKeyDown?.(event);
        return;
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();
        setHighlightedIndex((index) => (index + 1) % suggestions.length);
        return;
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        setHighlightedIndex(
          (index) => (index - 1 + suggestions.length) % suggestions.length,
        );
        return;
      }

      if (event.key === "Enter") {
        event.preventDefault();
        applySuggestion(suggestions[highlightedIndex]);
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        return;
      }

      if (event.key === "Tab") {
        setIsOpen(false);
      }

      onKeyDown?.(event);
    };

    useEffect(() => {
      const initial =
        typeof value === "string"
          ? value
          : typeof defaultValue === "string"
            ? defaultValue
            : "";

      if (initial) {
        updateSuggestions(initial);
      }
    }, [defaultValue, updateSuggestions, value]);

    useEffect(() => {
      if (!isOpen) return;

      function handlePointerDown(event: MouseEvent) {
        if (!rootRef.current?.contains(event.target as Node)) {
          setIsOpen(false);
        }
      }

      document.addEventListener("mousedown", handlePointerDown);
      return () => document.removeEventListener("mousedown", handlePointerDown);
    }, [isOpen]);

    const activeOptionId =
      isOpen && suggestions[highlightedIndex]
        ? `${listboxId}-option-${highlightedIndex}`
        : undefined;

    return (
      <div ref={rootRef} className={cn("email-input", className)}>
        <input
          {...props}
          ref={mergeRefs(inputRef, ref)}
          id={id}
          type="email"
          autoComplete="email"
          disabled={disabled}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          onBlur={onBlur}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            const currentValue = inputRef.current?.value ?? "";
            updateSuggestions(currentValue);
          }}
          className={cn("email-input__field", inputClassName)}
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={isOpen ? listboxId : undefined}
          aria-activedescendant={activeOptionId}
          aria-autocomplete="list"
        />

        {isOpen && suggestions.length > 0 ? (
          <ul
            id={listboxId}
            className="email-input__dropdown"
            role="listbox"
            aria-label="Email provider suggestions"
          >
            {suggestions.map((provider, index) => {
              const isActive = index === highlightedIndex;

              return (
                <li
                  key={provider.domain}
                  id={`${listboxId}-option-${index}`}
                  role="option"
                  aria-selected={isActive}
                  className={cn(
                    "email-input__option",
                    isActive && "email-input__option--active",
                  )}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    applySuggestion(provider);
                  }}
                >
                  <span
                    className="email-input__badge"
                    style={{ backgroundColor: provider.color }}
                    aria-hidden
                  >
                    {provider.label.charAt(0)}
                  </span>
                  <span className="email-input__suggestion">
                    <span className="email-input__local">{localPart}</span>
                    <span className="email-input__domain">@{provider.domain}</span>
                  </span>
                  <span className="email-input__label">{provider.label}</span>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    );
  },
);
