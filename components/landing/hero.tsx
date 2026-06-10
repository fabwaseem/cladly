"use client";

import Link from "next/link";
import { ArrowRight, Sparkle } from "@phosphor-icons/react";
import { motion } from "motion/react";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { fadeInUp, heroStagger, transitions } from "@/lib/motion";

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-20 pt-16 md:pb-28 md:pt-24">
      <motion.div
        className="pointer-events-none absolute inset-0 clad-hero-glow"
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      />

      <Container className="relative text-center">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={heroStagger}
        >
          <motion.div
            variants={fadeInUp}
            transition={transitions.smooth}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-clad-copper/30 bg-clad-copper/10 px-4 py-1.5 font-mono text-[11px] uppercase tracking-widest text-clad-copper"
          >
            <Sparkle className="h-4 w-4" weight="duotone" />
            Profession-native link-in-bio
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            transition={transitions.smooth}
            className="mx-auto max-w-4xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-clad-ink sm:text-5xl md:text-6xl lg:text-7xl"
          >
            The link-in-bio that already{" "}
            <span className="clad-text-gradient">knows</span> what you do.
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            transition={transitions.smooth}
            className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-clad-ink-muted md:text-xl"
          >
            Pick Designer, Developer, Musician, or Doctor. Get a page that fits your
            craft — live in under 3 minutes.
          </motion.p>

          <motion.div
            variants={fadeInUp}
            transition={transitions.smooth}
            className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button size="lg" asChild>
                <Link href="/api/auth/sign-in/social?provider=google">
                  Start free
                  <ArrowRight className="h-4 w-4" weight="duotone" />
                </Link>
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button variant="secondary" size="lg" asChild>
                <Link href="#how-it-works">See how it works</Link>
              </Button>
            </motion.div>
          </motion.div>

          <motion.p
            variants={fadeInUp}
            transition={transitions.smooth}
            className="mt-14 font-display text-sm font-semibold tracking-wide text-clad-accent"
          >
            Pick your profession. Wear your link.
          </motion.p>
        </motion.div>
      </Container>
    </section>
  );
}
