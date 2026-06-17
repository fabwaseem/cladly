"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { initializePaddle, type Paddle } from "@paddle/paddle-js";
import { useTheme } from "next-themes";

import { PaddleCheckoutModal } from "@/components/billing/paddle-checkout-modal";
import type { CheckoutSessionPayload } from "@/lib/api/billing-client";
import { transactionIdFromCheckoutEvent } from "@/lib/billing/paddle-checkout-events";
import { toast } from "@/lib/toast";

type PaddleContextValue = {
  paddle: Paddle | null;
  isReady: boolean;
  error: string | null;
  openCheckout: (checkout: CheckoutSessionPayload) => Promise<void>;
};

const PaddleContext = createContext<PaddleContextValue>({
  paddle: null,
  isReady: false,
  error: null,
  openCheckout: async () => {
    throw new Error("Paddle is not initialized");
  },
});

function paddleEnvironment(): "sandbox" | "production" {
  return process.env.NEXT_PUBLIC_PADDLE_ENVIRONMENT === "production"
    ? "production"
    : "sandbox";
}

export function PaddleProvider({ children }: { children: ReactNode }) {
  const [paddle, setPaddle] = useState<Paddle | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeCheckout, setActiveCheckout] =
    useState<CheckoutSessionPayload | null>(null);
  const { resolvedTheme } = useTheme();
  const initRef = useRef(false);
  const paddleRef = useRef<Paddle | null>(null);
  const activeCheckoutRef = useRef<CheckoutSessionPayload | null>(null);
  const ignoreCheckoutClosedRef = useRef(false);

  const markProgrammaticClose = useCallback(() => {
    ignoreCheckoutClosedRef.current = true;
  }, []);

  const closeCheckout = useCallback(() => {
    markProgrammaticClose();
    try {
      paddleRef.current?.Checkout.close();
    } catch {
      // Checkout may already be closed.
    }
    setActiveCheckout(null);
    activeCheckoutRef.current = null;
  }, [markProgrammaticClose]);

  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN?.trim();
    if (!token) {
      setError("NEXT_PUBLIC_PADDLE_CLIENT_TOKEN is not configured");
      return;
    }
    if (initRef.current) return;

    initRef.current = true;
    void initializePaddle({
      environment: paddleEnvironment(),
      token,
      eventCallback: (event) => {
        if (event.name === "checkout.loaded") {
          window.dispatchEvent(
            new CustomEvent("paddle:checkout-loaded", { detail: event }),
          );
        }

        if (event.name === "checkout.error") {
          const message =
            "detail" in event && event.detail && typeof event.detail === "object"
              ? String(
                  (event.detail as { message?: string }).message ??
                    "Checkout failed",
                )
              : "Checkout failed";
          toast.error(message);
        }

        if (event.name === "checkout.closed") {
          if (ignoreCheckoutClosedRef.current) {
            ignoreCheckoutClosedRef.current = false;
            return;
          }
        }

        if (event.name === "checkout.completed") {
          const checkoutKind = activeCheckoutRef.current?.kind;
          const transactionId = transactionIdFromCheckoutEvent(event.data);
          activeCheckoutRef.current = null;
          setActiveCheckout(null);
          window.dispatchEvent(
            new CustomEvent("paddle:checkout-completed", {
              detail: { kind: checkoutKind, transactionId },
            }),
          );
        }
      },
    })
      .then((instance) => {
        if (instance) {
          paddleRef.current = instance;
          setPaddle(instance);
          setIsReady(true);
        } else {
          setError("Failed to load Paddle.js — check your network or ad blocker");
        }
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to initialize Paddle");
      });
  }, []);

  const openCheckout = useCallback(
    async (checkout: CheckoutSessionPayload) => {
      const instance = paddleRef.current;
      if (!instance) {
        throw new Error(
          error ??
            "Payment system is still loading. Wait a moment and try again.",
        );
      }

      setActiveCheckout(checkout);
      activeCheckoutRef.current = checkout;
    },
    [error],
  );

  const checkoutTheme = resolvedTheme === "dark" ? "dark" : "light";
  const activePaddle = paddleRef.current;

  const value = useMemo(
    () => ({ paddle, isReady, error, openCheckout }),
    [paddle, isReady, error, openCheckout],
  );

  return (
    <PaddleContext.Provider value={value}>
      {children}
      {activeCheckout && activePaddle ? (
        <PaddleCheckoutModal
          checkout={activeCheckout}
          paddle={activePaddle}
          theme={checkoutTheme}
          onClose={closeCheckout}
          onBeforeProgrammaticClose={markProgrammaticClose}
          onOpenError={(message) => toast.error(message)}
        />
      ) : null}
    </PaddleContext.Provider>
  );
}

export function usePaddle() {
  return useContext(PaddleContext);
}

export { usePaddleCheckoutCompleted } from "@/lib/billing/paddle-checkout-events";
export type { PaddleCheckoutCompletedDetail } from "@/lib/billing/paddle-checkout-events";
