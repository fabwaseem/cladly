"use client";

import { AnimatePresence, motion } from "motion/react";

import { easeOut } from "@/lib/motion";
import { cn } from "@/lib/utils";

type OnboardingShellProps = {
  stepKey: string;
  progress: number;
  showBack?: boolean;
  showSkip?: boolean;
  onBack?: () => void;
  onSkip?: () => void;
  wide?: boolean;
  success?: boolean;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

export function OnboardingShell({
  stepKey,
  progress,
  showBack = false,
  showSkip = false,
  onBack,
  onSkip,
  wide = false,
  success = false,
  children,
  footer,
}: OnboardingShellProps) {
  return (
    <div className="onboarding">
      <div className="onboarding__progress-wrap">
        <div className="onboarding__progress" aria-hidden>
          <div
            className="onboarding__progress-bar"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      </div>

      <nav className="onboarding__nav" aria-label="Onboarding navigation">
        <button
          type="button"
          className="onboarding__nav-btn"
          onClick={onBack}
          disabled={!showBack}
        >
          {showBack ? "← Back" : ""}
        </button>
        <button
          type="button"
          className="onboarding__nav-btn"
          onClick={onSkip}
          disabled={!showSkip}
        >
          {showSkip ? "Skip" : ""}
        </button>
      </nav>

      <main
        className={cn(
          "onboarding__main",
          wide && "onboarding__main--wide",
          success && "onboarding__main--success",
        )}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={stepKey}
            className="onboarding-step-enter"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.42, ease: easeOut }}
          >
            {children}
          </motion.div>
        </AnimatePresence>

        {footer ? <div className="onboarding__footer">{footer}</div> : null}
      </main>
    </div>
  );
}

export function OnboardingContinueButton({
  children,
  disabled,
  loading,
  onClick,
  type = "button",
  className,
}: {
  children: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
}) {
  return (
    <button
      type={type}
      className={cn("onboarding__continue", className)}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading ? "..." : children}
    </button>
  );
}
