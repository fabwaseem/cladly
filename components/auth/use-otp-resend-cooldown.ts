"use client";

import { useEffect, useState } from "react";

const RESEND_COOLDOWN_SECONDS = 60;

export function useOtpResendCooldown(active: boolean) {
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!active) {
      setCooldown(0);
      return;
    }
    setCooldown(RESEND_COOLDOWN_SECONDS);
  }, [active]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setTimeout(() => {
      setCooldown((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [cooldown]);

  function restartCooldown() {
    setCooldown(RESEND_COOLDOWN_SECONDS);
  }

  return {
    cooldown,
    restartCooldown,
    canResend: cooldown <= 0,
  };
}
