"use client";

import {
  motion,
  type HTMLMotionProps,
  type Variants,
} from "motion/react";

import {
  fadeInUp,
  staggerContainer,
  transitions,
  viewport,
} from "@/lib/motion";
import { cn } from "@/lib/utils";

type MotionDivProps = HTMLMotionProps<"div">;

type FadeInProps = MotionDivProps & {
  delay?: number;
  variant?: "up" | "fade" | "scale";
};

const variantMap = {
  up: fadeInUp,
  fade: { hidden: { opacity: 0 }, visible: { opacity: 1 } },
  scale: {
    hidden: { opacity: 0, scale: 0.96 },
    visible: { opacity: 1, scale: 1 },
  },
};

export function FadeIn({
  delay = 0,
  variant = "up",
  className,
  transition,
  ...props
}: FadeInProps) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={viewport}
      variants={variantMap[variant]}
      transition={{ ...transitions.smooth, delay, ...transition }}
      {...props}
    />
  );
}

export function Stagger({
  className,
  children,
  variants = staggerContainer,
  ...props
}: MotionDivProps & { variants?: Variants }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={viewport}
      variants={variants}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  className,
  transition,
  ...props
}: MotionDivProps) {
  return (
    <motion.div
      className={className}
      variants={fadeInUp}
      transition={{ ...transitions.smooth, ...transition }}
      {...props}
    />
  );
}

export function MotionSection({
  className,
  children,
  ...props
}: MotionDivProps) {
  return (
    <motion.section
      className={cn(className)}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={viewport}
      transition={transitions.subtle}
      {...props}
    >
      {children}
    </motion.section>
  );
}
