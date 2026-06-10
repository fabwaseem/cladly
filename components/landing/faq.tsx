"use client";

import { CaretDown } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import { FadeIn } from "@/components/common/motion";
import { Container } from "@/components/ui/container";
import { transitions } from "@/lib/motion";
import { cn } from "@/lib/utils";

const faqs = [
  {
    question: "Is Cladly really free?",
    answer:
      "Yes. The free plan gives you a full page, unlimited links, skins, and basic analytics — forever. Pro adds advanced analytics, email collection, and removes the Cladly badge.",
  },
  {
    question: "What makes a skin different from a theme?",
    answer:
      "A theme swaps colors. A skin is a complete experience — layout, typography, motion, and widgets designed around how your profession presents online. A developer's page shouldn't look like a musician's.",
  },
  {
    question: "Can I switch skins later?",
    answer:
      "Any time, with one click. Your links, bio, and analytics stay exactly as they are — only the presentation changes.",
  },
  {
    question: "My profession doesn't have a skin yet. Should I wait?",
    answer:
      "No — start with a universal skin today. New profession skins ship regularly, and you can switch the moment yours lands.",
  },
  {
    question: "Do I need to know how to code?",
    answer:
      "Not at all. Pick platforms, type your username, and Cladly builds the links. The whole setup takes under three minutes.",
  },
  {
    question: "Can I use my own domain?",
    answer:
      "Custom domains are part of the Business plan. Free and Pro pages live at cladly.bio/yourname — short, clean, and memorable.",
  },
];

function FaqItem({
  question,
  answer,
  open,
  onToggle,
}: {
  question: string;
  answer: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="overflow-hidden rounded-clad-lg border border-clad-border bg-clad-surface">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
      >
        <span className="font-display text-base font-bold text-clad-ink sm:text-lg">
          {question}
        </span>
        <CaretDown
          className={cn(
            "h-4 w-4 shrink-0 text-clad-ink-muted transition-transform duration-300",
            open && "rotate-180 text-clad-accent",
          )}
          weight="bold"
        />
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={transitions.smooth}
          >
            <p className="px-5 pb-5 text-sm leading-relaxed text-clad-ink-muted sm:px-6 sm:pb-6">
              {answer}
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 md:py-28">
      <Container>
        <FadeIn className="mx-auto mb-14 max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-clad-copper">
            07 — FAQ
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-clad-ink md:text-4xl">
            Questions, answered.
          </h2>
        </FadeIn>

        <div className="mx-auto max-w-2xl space-y-3">
          {faqs.map((faq, index) => (
            <FadeIn key={faq.question} delay={index * 0.04}>
              <FaqItem
                question={faq.question}
                answer={faq.answer}
                open={openIndex === index}
                onToggle={() =>
                  setOpenIndex((current) => (current === index ? null : index))
                }
              />
            </FadeIn>
          ))}
        </div>
      </Container>
    </section>
  );
}
