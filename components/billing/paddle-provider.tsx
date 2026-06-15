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

import type { CheckoutSessionPayload } from "@/lib/api/billing-client";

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
  const { resolvedTheme } = useTheme();
  const initRef = useRef(false);
  const paddleRef = useRef<Paddle | null>(null);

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
        if (event.name === "checkout.completed") {
          window.dispatchEvent(
            new CustomEvent("paddle:checkout-completed", { detail: event }),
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
      if (!instance || !isReady) {
        throw new Error(
          error ??
            "Payment system is still loading. Wait a moment and try again.",
        );
      }

      instance.Checkout.open({
        items: [{ priceId: checkout.priceId, quantity: 1 }],
        customer: checkout.customerId
          ? { id: checkout.customerId }
          : { email: checkout.customerEmail },
        customData: checkout.customData,
        settings: {
          displayMode: "overlay",
          theme: resolvedTheme === "dark" ? "dark" : "light",
          allowDiscountRemoval: checkout.settings.allowDiscountRemoval,
          successUrl: checkout.successUrl,
        },
      });
    },
    [error, isReady, resolvedTheme],
  );

  const value = useMemo(
    () => ({ paddle, isReady, error, openCheckout }),
    [paddle, isReady, error, openCheckout],
  );

  return <PaddleContext.Provider value={value}>{children}</PaddleContext.Provider>;
}

export function usePaddle() {
  return useContext(PaddleContext);
}

export function usePaddleCheckoutCompleted(onComplete: () => void) {
  const handler = useCallback(() => {
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    window.addEventListener("paddle:checkout-completed", handler);
    return () => window.removeEventListener("paddle:checkout-completed", handler);
  }, [handler]);
}
