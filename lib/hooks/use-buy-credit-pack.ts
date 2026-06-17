"use client";

import { useState } from "react";

import { usePaddle } from "@/components/billing/paddle-provider";
import { buyCreditPack } from "@/lib/api/billing-client";
import { toast } from "@/lib/toast";

export function useBuyCreditPack() {
  const { openCheckout } = usePaddle();
  const [buyingCredits, setBuyingCredits] = useState(false);

  async function purchaseCreditPack() {
    setBuyingCredits(true);
    try {
      const payload = await buyCreditPack();
      await openCheckout(payload);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not start credit checkout",
      );
      throw err;
    } finally {
      setBuyingCredits(false);
    }
  }

  return { purchaseCreditPack, buyingCredits };
}
