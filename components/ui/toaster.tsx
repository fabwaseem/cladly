"use client";

import { Check, WarningCircle, X } from "@phosphor-icons/react";
import hotToast, {
  Toaster as HotToaster,
  type Toast,
} from "react-hot-toast";

import { cn } from "@/lib/utils";

type ToastVariant = "success" | "error";

function CladToast({
  t,
  message,
  variant,
}: {
  t: Toast;
  message: string;
  variant: ToastVariant;
}) {
  return (
    <div
      className={cn(
        "pointer-events-auto flex max-w-[min(100vw-2rem,24rem)] items-center gap-3 rounded-clad-lg border border-clad-border-strong bg-clad-surface px-5 py-3.5 text-sm font-medium text-clad-ink shadow-[0_12px_40px_var(--clad-shadow-layer)] transition-all",
        t.visible
          ? "translate-y-0 opacity-100"
          : "translate-y-2 opacity-0",
      )}
      role="status"
    >
      <span
        className={cn(
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
          variant === "success"
            ? "bg-clad-success/15 text-clad-success"
            : "bg-clad-error/15 text-clad-error",
        )}
      >
        {variant === "success" ? (
          <Check className="h-4 w-4" weight="bold" />
        ) : (
          <WarningCircle className="h-4 w-4" weight="bold" />
        )}
      </span>
      <span className="min-w-0 flex-1 leading-snug">{message}</span>
      <button
        type="button"
        onClick={() => hotToast.dismiss(t.id)}
        className="shrink-0 cursor-pointer rounded-full p-1 text-clad-ink-muted transition-colors hover:bg-clad-surface-2 hover:text-clad-ink"
        aria-label="Dismiss notification"
      >
        <X className="h-3.5 w-3.5" weight="bold" />
      </button>
    </div>
  );
}

function showToast(message: string, variant: ToastVariant) {
  return hotToast.custom((t) => (
    <CladToast t={t} message={message} variant={variant} />
  ));
}

export const toast = {
  success: (message: string) => showToast(message, "success"),
  error: (message: string) => showToast(message, "error"),
};

export function Toaster() {
  return (
    <HotToaster
      position="bottom-center"
      containerClassName="!bottom-6 !z-[300]"
      gutter={10}
      toastOptions={{ duration: 3000 }}
    />
  );
}
