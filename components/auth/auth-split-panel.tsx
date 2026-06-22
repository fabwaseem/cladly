"use client";

import Link from "next/link";
import { motion } from "motion/react";

import { AuthStepTransition } from "@/components/auth/auth-step-transition";
import { easeOut } from "@/lib/motion";
import { cn } from "@/lib/utils";

type AuthSplitPanelProps = {
  title: string;
  description?: string;
  backHref?: string | null;
  onBack?: () => void;
  backLabel?: string;
  animationKey?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
};

export function AuthSplitPanel({
  title,
  description,
  backHref = "/",
  onBack,
  backLabel = "Back",
  animationKey = "static",
  footer,
  children,
  className,
}: AuthSplitPanelProps) {
  const showBackLink = !onBack && backHref != null && backHref.length > 0;
  const showBackButton = Boolean(onBack);

  const mainContent = (
    <>
      <header className="auth-split-panel__header">
        <h1 className="auth-split-panel__title">{title}</h1>
        {description ? <p className="auth-split-panel__description">{description}</p> : null}
      </header>

      <div className="auth-split-panel__body">{children}</div>

      {footer ? <footer className="auth-split-panel__footer">{footer}</footer> : null}
    </>
  );

  return (
    <motion.div
      className={cn("auth-split-panel", className)}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.46, ease: easeOut }}
    >
      {showBackLink ? (
        <Link href={backHref} className="auth-split-panel__back">
          ← {backLabel}
        </Link>
      ) : null}

      {showBackButton ? (
        <button type="button" onClick={onBack} className="auth-split-panel__back">
          ← {backLabel}
        </button>
      ) : null}

      <AuthStepTransition stepKey={animationKey}>{mainContent}</AuthStepTransition>
    </motion.div>
  );
}
