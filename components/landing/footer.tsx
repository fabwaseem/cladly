"use client";

import Link from "next/link";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { useRef } from "react";

import { Logo } from "@/components/common/logo";
import { Container } from "@/components/ui/container";
import { legalRoutes } from "@/lib/legal/config";
import { transitions } from "@/lib/motion";
import { siteConfig } from "@/lib/seo/site";

const allFooterLinks = [
  { href: "/#skins", label: "Skins" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/blog", label: "Blog" },
];

function getFooterLinks(showPricing: boolean) {
  return showPricing
    ? allFooterLinks
    : allFooterLinks.filter((link) => !link.href.includes("pricing"));
}

const legalLinks = [
  { href: legalRoutes.terms, label: "Terms of Service" },
  { href: legalRoutes.privacy, label: "Privacy Policy" },
  { href: legalRoutes.refund, label: "Refund Policy" },
];

const WORD = "CLADLY";

const depthLayers = [
  { z: -48, opacity: 0.06, color: "var(--clad-accent)" },
  { z: -32, opacity: 0.1, color: "var(--clad-accent-mid)" },
  { z: -16, opacity: 0.14, color: "var(--clad-copper)" },
];

function FooterWordmark() {
  const ref = useRef<HTMLDivElement>(null);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [6, -6]), {
    stiffness: 120,
    damping: 18,
  });
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-8, 8]), {
    stiffness: 120,
    damping: 18,
  });
  const glowX = useSpring(useTransform(pointerX, [-0.5, 0.5], ["35%", "65%"]), {
    stiffness: 80,
    damping: 20,
  });
  const glowY = useSpring(useTransform(pointerY, [-0.5, 0.5], ["30%", "70%"]), {
    stiffness: 80,
    damping: 20,
  });
  const glowBackground = useMotionTemplate`radial-gradient(ellipse 55% 45% at ${glowX} ${glowY}, var(--clad-accent-glow), transparent 65%)`;

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function handlePointerLeave() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <div
      ref={ref}
      className="@container relative w-full  py-8 sm:py-10 md:py-14"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <motion.div
        className="pointer-events-none absolute inset-0 -z-10 opacity-70"
        style={{ background: glowBackground }}
        aria-hidden
      />

      <Link
        href="/"
        className="footer-wordmark group block outline-none"
        aria-label="Cladly home"
      >
        <motion.div
          className="mx-auto flex w-full max-w-full justify-center font-display text-[clamp(2.25rem,calc(100cqw/6.75),13rem)] font-extrabold leading-[0.85] tracking-[-0.05em] sm:tracking-[-0.04em]"
          style={{
            perspective: 1200,
            rotateX,
            rotateY,
            transformStyle: "preserve-3d",
          }}
        >
          {WORD.split("").map((letter, index) => (
            <motion.span
              key={`${letter}-${index}`}
              className="relative inline-block shrink-0 will-change-transform"
              style={{ transformStyle: "preserve-3d" }}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px 120px 0px" }}
              transition={{ ...transitions.smooth, delay: index * 0.04 }}
              whileHover={{
                z: 56,
                scale: 1.04,
                transition: transitions.spring,
              }}
            >
              {depthLayers.map((layer) => (
                <span
                  key={layer.z}
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{
                    color: layer.color,
                    opacity: layer.opacity,
                    transform: `translateZ(${layer.z * 0.5}px) translateX(${Math.abs(layer.z) * 0.02}px) translateY(${Math.abs(layer.z) * 0.03}px)`,
                  }}
                >
                  {letter}
                </span>
              ))}

              <span
                className="footer-letter-face relative text-clad-ink transition-all duration-500"
                style={{ transform: "translateZ(0px)" }}
              >
                {letter}
              </span>
            </motion.span>
          ))}
        </motion.div>

        <p className="mx-auto mt-5 max-w-xs px-2 text-center font-display text-xs font-semibold leading-relaxed tracking-wide text-clad-ink-muted transition-colors duration-300 group-hover:text-clad-accent sm:mt-6 sm:max-w-none sm:text-sm">
          {siteConfig.tagline}
        </p>
      </Link>
    </div>
  );
}

export function Footer({ showPricing = true }: { showPricing?: boolean }) {
  const footerLinks = getFooterLinks(showPricing);

  return (
    <footer className="relative mt-8  border-t border-clad-border bg-clad-surface/40 pt-16 md:pt-20">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-clad-accent/40 to-transparent"
        aria-hidden
      />

      <Container>
        <div className="flex flex-col items-center justify-between gap-6 border-b border-clad-border pb-8 sm:gap-8 sm:pb-10 md:flex-row md:items-end">
          <Logo size="md" />

          <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 sm:gap-x-8 sm:gap-y-3">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-clad-ink-muted transition-colors hover:text-clad-accent"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/signup"
              className="inline-flex items-center rounded-full border border-clad-border bg-clad-surface px-5 py-2.5 text-sm font-medium text-clad-ink shadow-[0_2px_0_var(--clad-shadow-layer)] transition-colors hover:border-clad-accent/30 hover:text-clad-accent"
            >
              Create your page — free
            </Link>
          </motion.div>
        </div>

        <FooterWordmark />

        <nav
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-clad-border py-6 text-sm"
          aria-label="Legal"
        >
          {legalLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-medium text-clad-ink-muted transition-colors hover:text-clad-accent"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-clad-border py-8 text-center md:flex-row md:text-left">
          <p className="font-mono text-xs text-clad-ink-muted">
            made with{" "}
            <span className="font-medium text-clad-accent">cladly</span>
          </p>
          <p className="text-sm text-clad-ink-muted">
            © {new Date().getFullYear()} Cladly. All rights reserved.
          </p>
        </div>
      </Container>
    </footer>
  );
}
