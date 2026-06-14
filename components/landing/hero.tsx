"use client";

import { ArrowRight, Sparkle } from "@phosphor-icons/react";
import { motion } from "motion/react";
import dynamic from "next/dynamic";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { fadeInUp, heroStagger, transitions } from "@/lib/motion";

const HeroScene = dynamic(() => import("@/components/landing/hero-scene"), {
  ssr: false,
});

const stats = [
  { value: "10k+", label: "Pages created" },
  { value: "14+", label: "Profession skins" },
  { value: "∞", label: "Links per page" },
  { value: "<3 min", label: "To publish" },
];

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

      {/* 3D scene */}
      <motion.div
        className="pointer-events-none absolute inset-0 hidden opacity-[0.42] mask-[radial-gradient(ellipse_70%_60%_at_50%_45%,transparent_20%,black_75%)] sm:block"
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.42 }}
        transition={{ duration: 1.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <HeroScene />
      </motion.div>

      <Container className="relative text-center">
        <motion.div initial="hidden" animate="visible" variants={heroStagger}>
          <motion.div
            variants={fadeInUp}
            transition={transitions.smooth}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-clad-copper/30 bg-clad-copper/10 px-4 py-1.5 font-mono text-[11px] uppercase tracking-widest text-clad-copper"
          >
            <Sparkle className="h-4 w-4" weight="duotone" />
            Link-in-bio, by profession
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            transition={transitions.smooth}
            className="mx-auto max-w-4xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-clad-ink sm:text-5xl md:text-6xl lg:text-7xl"
          >
            Your bio link deserves better than a{" "}
            <span className="clad-text-gradient">generic list</span>.
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            transition={transitions.smooth}
            className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-clad-ink-muted md:text-xl"
          >
            Pick a skin built for your craft. Add your links. Publish at
            cladly.bio/yourname — live in under 3 minutes.
          </motion.p>

          <motion.div
            variants={fadeInUp}
            transition={transitions.smooth}
            className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button size="lg" asChild>
                <Link href="/signup">
                  Create your page — free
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
            className="mt-12 font-display text-sm font-semibold tracking-wide text-clad-accent"
          >
            Pick your profession. Wear your link.
          </motion.p>

          {/* stats */}
          <motion.dl
            variants={fadeInUp}
            transition={transitions.smooth}
            className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-clad-lg border border-clad-border bg-clad-border sm:grid-cols-4"
          >
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col-reverse bg-clad-surface/85 px-4 py-5 backdrop-blur-sm"
              >
                <dt className="mt-1 font-mono text-[10px] uppercase tracking-widest text-clad-ink-muted">
                  {stat.label}
                </dt>
                <dd className="font-display text-2xl font-extrabold text-clad-ink md:text-3xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>
      </Container>
    </section>
  );
}
