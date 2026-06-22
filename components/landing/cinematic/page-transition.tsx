"use client";

import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import { type ReactNode, useRef } from "react";

import { easeOut } from "@/lib/motion";

export function CinematicPageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const skipEnter = useRef(true);

  return (
    <motion.div
      key={pathname}
      className="cinema-page-transition"
      initial={skipEnter.current ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.46, ease: easeOut }}
      onAnimationComplete={() => {
        skipEnter.current = false;
      }}
    >
      {children}
    </motion.div>
  );
}
