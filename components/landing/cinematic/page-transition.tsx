"use client";

import { type ReactNode, useRef } from "react";
import { motion } from "motion/react";
import { usePathname } from "next/navigation";

import { easeOut } from "@/lib/motion";
import { cn } from "@/lib/utils";

export function CinematicPageTransition({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const skipEnter = useRef(true);

  return (
    <motion.div
      key={pathname}
      className={cn("cinema-page-transition", className)}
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
