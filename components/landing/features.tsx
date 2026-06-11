"use client";

import {
  ChartLineUp,
  Clock,
  DeviceMobile,
  PaintBrush,
  Stack,
  UserFocus,
} from "@phosphor-icons/react";
import { motion } from "motion/react";

import { FadeIn, Stagger, StaggerItem } from "@/components/common/motion";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { transitions } from "@/lib/motion";

const features = [
  {
    icon: UserFocus,
    title: "Profession-first setup",
    description:
      "We ask what you do before we ask what color you like. Your page starts with the right layout for your job.",
  },
  {
    icon: Stack,
    title: "Defaults that get it",
    description:
      "Pre-built link slots and starter copy tuned to how designers, developers, and musicians actually show up online.",
  },
  {
    icon: Clock,
    title: "Live in minutes",
    description:
      "Publish at cladly.bio/yourname and paste one URL into Instagram, LinkedIn, TikTok, or your email signature.",
  },
  {
    icon: PaintBrush,
    title: "Skins, not themes",
    description:
      "A theme swaps colors. A skin rebuilds layout, typography, and motion — designed for your profession from scratch.",
  },
  {
    icon: ChartLineUp,
    title: "Analytics built in",
    description:
      "Views, clicks, CTR, top links, and peak hours — no tracking pixels, no setup doc, no third-party dashboard.",
  },
  {
    icon: DeviceMobile,
    title: "Built for phones",
    description:
      "Most bio traffic is mobile. Every skin loads fast, reads clearly, and looks sharp on a small screen.",
  },
];

export function Features() {
  return (
    <section id="features" className="py-20 md:py-28">
      <Container>
        <FadeIn className="mx-auto mb-14 max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-clad-copper">
            01 — Why Cladly
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-clad-ink md:text-4xl">
            Everything a generic link-in-bio can&apos;t give you.
          </h2>
        </FadeIn>

        <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {features.map((feature) => (
            <StaggerItem key={feature.title}>
              <motion.div
                whileHover={{ y: -4 }}
                transition={transitions.spring}
                className="h-full"
              >
                <Card layered className="group h-full">
                  <feature.icon
                    className="mb-4 h-9 w-9 text-clad-accent"
                    weight="duotone"
                  />
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </Card>
              </motion.div>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}
