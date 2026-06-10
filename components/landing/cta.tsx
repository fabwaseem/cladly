"use client";

import Link from "next/link";
import { motion } from "motion/react";

import { FadeIn } from "@/components/common/motion";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { transitions } from "@/lib/motion";

export function Cta() {
  return (
    <section className="pb-20 md:pb-28">
      <Container>
        <FadeIn variant="scale">
          <div className="relative overflow-hidden rounded-clad-xl border border-clad-border bg-clad-surface px-8 py-16 text-center md:px-16 md:py-20">
            <div className="pointer-events-none absolute inset-0 clad-hero-glow" aria-hidden />
            <div className="relative">
              <h2 className="font-display text-3xl font-bold tracking-tight text-clad-ink md:text-4xl">
                Ready to wear your link?
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-clad-ink-muted">
                Join professionals who stopped using generic link lists and started
                looking like they mean business.
              </p>
              <motion.div
                className="mt-8 inline-block"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                transition={transitions.spring}
              >
                <Button size="lg" asChild>
                  <Link href="/api/auth/sign-in/social?provider=google">
                    Create your page — free
                  </Link>
                </Button>
              </motion.div>
            </div>
          </div>
        </FadeIn>
      </Container>
    </section>
  );
}
