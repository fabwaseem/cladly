"use client";

import { AnimatePresence, motion } from "motion/react";

import { easeOut } from "@/lib/motion";

type AuthStepTransitionProps = {
  stepKey: string;
  children: React.ReactNode;
};

export function AuthStepTransition({ stepKey, children }: AuthStepTransitionProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={stepKey}
        className="auth-step-transition"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -14 }}
        transition={{ duration: 0.46, ease: easeOut }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
