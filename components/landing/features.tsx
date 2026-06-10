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
    title: "Profession-first",
    description:
      "Signup asks what you do — not which color you like. Your role drives the layout.",
  },
  {
    icon: Stack,
    title: "Opinionated defaults",
    description:
      "Pre-filled link slots, widgets, and copy tuned to how your profession presents online.",
  },
  {
    icon: Clock,
    title: "Live in 3 minutes",
    description:
      "Publish to cladly.bio/yourname and paste one link in your Instagram or LinkedIn bio.",
  },
  {
    icon: PaintBrush,
    title: "Skins, not themes",
    description:
      "Each skin is a full server-rendered experience — typography, motion, and layout included.",
  },
  {
    icon: ChartLineUp,
    title: "Built-in insights",
    description:
      "Views, clicks, top links, referrers, and peak hours — without wiring up anything.",
  },
  {
    icon: DeviceMobile,
    title: "Mobile-perfect",
    description:
      "Most bio traffic is mobile. Every skin is designed phone-first and loads instantly.",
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
            Same one link. A page that fits your job.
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
