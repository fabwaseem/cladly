"use client";

import { CircleNotch, Lock, Sparkle } from "@phosphor-icons/react";
import type { Paddle } from "@paddle/paddle-js";
import { useEffect, useRef, useState } from "react";

import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import type { CheckoutSessionPayload } from "@/lib/api/billing-client";
import { buildPaddleCheckoutOpenOptions } from "@/lib/billing/paddle-checkout-utils";
import { planDisplayName } from "@/lib/billing/plans";
import { DEFAULT_CREDIT_PACK_CONFIG } from "@/lib/billing/credit-pack-config";
import { usePlan } from "@/lib/hooks/use-plan";
import {
  CLADLY_PADDLE_FRAME_TARGET,
  type PaddleCheckoutTheme,
} from "@/lib/billing/paddle-theme";
import { cn } from "@/lib/utils";

type PaddleCheckoutModalProps = {
  checkout: CheckoutSessionPayload;
  paddle: Paddle;
  theme: PaddleCheckoutTheme;
  onClose: () => void;
  onBeforeProgrammaticClose: () => void;
  onOpenError: (message: string) => void;
};

export function PaddleCheckoutModal({
  checkout,
  paddle,
  theme,
  onClose,
  onBeforeProgrammaticClose,
  onOpenError,
}: PaddleCheckoutModalProps) {
  const { creditPack } = usePlan();
  const pack = creditPack ?? DEFAULT_CREDIT_PACK_CONFIG;
  const [loaded, setLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const openedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    let frameId = 0;

    const handleLoaded = () => setLoaded(true);
    window.addEventListener("paddle:checkout-loaded", handleLoaded);

    const tryOpen = () => {
      if (cancelled || openedRef.current) return;

      const container = containerRef.current;
      if (!container?.isConnected) {
        frameId = requestAnimationFrame(tryOpen);
        return;
      }

      openedRef.current = true;
      try {
        paddle.Checkout.open(buildPaddleCheckoutOpenOptions(checkout, theme));
      } catch (err) {
        openedRef.current = false;
        onOpenError(
          err instanceof Error ? err.message : "Could not open checkout",
        );
        onClose();
      }
    };

    frameId = requestAnimationFrame(tryOpen);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      window.removeEventListener("paddle:checkout-loaded", handleLoaded);

      if (openedRef.current) {
        onBeforeProgrammaticClose();
        openedRef.current = false;
        try {
          paddle.Checkout.close();
        } catch {
          // Checkout may already be closed.
        }
      }
    };
  }, [checkout, paddle, theme, onClose, onBeforeProgrammaticClose, onOpenError]);

  const planName =
    checkout.kind === "credit_pack"
      ? "AI credit pack"
      : planDisplayName(checkout.customData.plan);
  const intervalLabel =
    checkout.kind === "credit_pack"
      ? `${pack.quantity} Cladly credits · ${pack.priceDisplay}`
      : checkout.customData.interval === "yearly"
        ? "Billed yearly"
        : "Billed monthly";

  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <ModalContent
        className="flex max-h-[min(820px,calc(100dvh-3rem))] max-w-xl flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
        onPointerDownOutside={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <div className="shrink-0 border-b border-clad-border bg-clad-surface-2/40 px-6 py-5">
          <ModalHeader className="gap-1.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex size-8 items-center justify-center rounded-clad-sm bg-clad-accent-subtle text-clad-accent">
                <Sparkle className="size-4" weight="fill" />
              </span>
              <ModalTitle className="text-lg sm:text-xl">
                {checkout.kind === "credit_pack"
                  ? "Buy Cladly credits"
                  : `Subscribe to ${planName}`}
              </ModalTitle>
            </div>
            <ModalDescription>{intervalLabel}</ModalDescription>
          </ModalHeader>
        </div>

        <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain bg-clad-surface px-3 py-3 scrollbar-none sm:px-5 sm:py-4">
          {!loaded ? (
            <div
              className="absolute inset-0 z-10 flex min-h-[420px] flex-col items-center justify-center gap-3 bg-clad-surface"
              aria-live="polite"
              aria-busy="true"
            >
              <CircleNotch
                className="size-8 animate-spin text-clad-accent"
                weight="bold"
              />
              <p className="text-sm text-clad-ink-muted">Loading secure checkout…</p>
            </div>
          ) : null}

          <div
            ref={containerRef}
            className={cn(CLADLY_PADDLE_FRAME_TARGET, "w-full min-h-[420px]")}
            aria-label="Payment checkout"
          />
        </div>

        <div className="flex shrink-0 items-center justify-center gap-1.5 border-t border-clad-border bg-clad-surface-2/30 px-6 py-3 text-xs text-clad-ink-muted">
          <Lock className="size-3.5 shrink-0" weight="fill" />
          <span>Payments are securely processed by Paddle</span>
        </div>
      </ModalContent>
    </Modal>
  );
}
