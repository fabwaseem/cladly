export const easeOut = [0.22, 1, 0.36, 1] as const;

export const transitions = {
  smooth: { duration: 0.55, ease: easeOut },
  subtle: { duration: 0.4, ease: easeOut },
  spring: { type: "spring" as const, stiffness: 280, damping: 28 },
};

export const viewport = {
  once: true,
  margin: "0px 0px -48px 0px",
  amount: 0.15,
} as const;

export const fadeInUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
};

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: { opacity: 1, scale: 1 },
};

export const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.06,
    },
  },
};

export const heroStagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.12,
    },
  },
};
