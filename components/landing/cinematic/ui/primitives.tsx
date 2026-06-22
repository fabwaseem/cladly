"use client";

import Link from "next/link";

import { getHashFromHref, isInternalHref } from "@/lib/landing/cinematic/navigation";
import { cn } from "@/lib/utils";

import { ArrowRight, ArrowUpRight } from "../icons";
import { useLanding } from "../landing-provider";
import { HoverSpring } from "./hover-spring";

type PillButtonProps = {
  variant?: "dark" | "light" | "outline";
  arrow?: "right" | "up-right" | false;
  children: React.ReactNode;
  className?: string;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
};

export function PillButton({
  variant = "dark",
  arrow = false,
  children,
  className,
  href,
  onClick,
  type = "button",
  disabled,
}: PillButtonProps) {
  const arrowShift =
    arrow === "up-right"
      ? { from: { translateX: 0, translateY: 0 }, to: { translateX: 2, translateY: -2 } }
      : arrow === "right"
        ? { from: { translateX: 0 }, to: { translateX: 3 } }
        : null;

  const classes = cn(
    "cinema-pill-btn",
    `cinema-pill-btn--${variant}`,
    arrow && "cinema-pill-btn--with-arrow",
  );

  const inner = (
    <>
      <span>{children}</span>
      {arrow ? (
        <span
          className={cn(
            "cinema-pill-btn__badge",
            variant === "dark" && "cinema-pill-btn__badge--invert",
          )}
        >
          {arrowShift ? (
            <HoverSpring from={arrowShift.from} to={arrowShift.to} tension={320} friction={18}>
              {arrow === "up-right" ? <ArrowUpRight /> : <ArrowRight />}
            </HoverSpring>
          ) : arrow === "up-right" ? (
            <ArrowUpRight />
          ) : (
            <ArrowRight />
          )}
        </span>
      ) : null}
    </>
  );

  return (
    <HoverSpring
      className={cn("cinema-pill-btn-wrap", className)}
      from={{ transform: "scale(1)" }}
      to={{ transform: "scale(1.04)" }}
      tension={320}
      friction={18}
    >
      {href ? (
        <Link href={href} className={classes}>
          {inner}
        </Link>
      ) : (
        <button type={type} onClick={onClick} disabled={disabled} className={classes}>
          {inner}
        </button>
      )}
    </HoverSpring>
  );
}

type EyebrowProps = {
  children: React.ReactNode;
  tone?: "dark" | "light";
  className?: string;
  bordered?: boolean;
};

export function Eyebrow({
  children,
  tone = "dark",
  className,
  bordered,
}: EyebrowProps) {
  return (
    <span
      className={cn(
        "cinema-eyebrow",
        `cinema-eyebrow--${tone}`,
        bordered && "cinema-eyebrow--bordered",
        className,
      )}
    >
      <span className="cinema-eyebrow__dot" aria-hidden />
      {children}
    </span>
  );
}

type AnimatedLinkProps = {
  href: string;
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  shift?: number;
  fromOpacity?: number;
};

export function AnimatedLink({
  href,
  children,
  className,
  onClick,
  shift = 4,
  fromOpacity = 0.65,
}: AnimatedLinkProps) {
  const { navigate } = useLanding();
  const hash = getHashFromHref(href);
  const isInPageSection = Boolean(hash && href.startsWith("/#"));

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (isInPageSection && hash) {
      e.preventDefault();
      navigate(hash);
    }
  };

  const linkScroll = isInPageSection ? false : undefined;

  const inner = (
    <HoverSpring
      from={{ translateX: 0, opacity: fromOpacity }}
      to={{ translateX: shift, opacity: 1 }}
      tension={320}
      friction={22}
    >
      {children}
    </HoverSpring>
  );

  if (isInternalHref(href)) {
    return (
      <Link
        href={href}
        scroll={linkScroll}
        className={cn("cinema-animated-link", className)}
        onClick={handleClick}
      >
        {inner}
      </Link>
    );
  }

  return (
    <a href={href} className={cn("cinema-animated-link", className)} onClick={onClick}>
      {inner}
    </a>
  );
}

export function TagChip({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <span className={cn("cinema-tag-chip", className)}>{children}</span>;
}
