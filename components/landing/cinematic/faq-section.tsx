"use client";

import { CaretDown } from "@phosphor-icons/react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

import { faqsForDisplay } from "@/components/landing/faq-data";
import { cn } from "@/lib/utils";

import { Eyebrow } from "./ui/primitives";
import { LineReveal, Reveal } from "./ui/reveal";

const FAQ_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const FAQ_DURATION_MS = 380;

function FaqAnswer({ open, answer }: { open: boolean; answer: string }) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useLayoutEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;

    if (open) {
      setHeight(inner.scrollHeight);
      return;
    }

    const currentHeight = inner.scrollHeight;
    setHeight(currentHeight);

    const frame = requestAnimationFrame(() => setHeight(0));
    return () => cancelAnimationFrame(frame);
  }, [open, answer]);

  useEffect(() => {
    if (!open) return;

    const inner = innerRef.current;
    if (!inner) return;

    const syncHeight = () => setHeight(inner.scrollHeight);
    const observer = new ResizeObserver(syncHeight);
    observer.observe(inner);

    return () => observer.disconnect();
  }, [open, answer]);

  return (
    <div
      className="cinema-faq__answer"
      style={
        {
          height,
          "--faq-duration": `${FAQ_DURATION_MS}ms`,
          "--faq-ease": FAQ_EASE,
        } as CSSProperties
      }
      aria-hidden={!open}
    >
      <div ref={innerRef} className="cinema-faq__answer-inner">
        <p>{answer}</p>
      </div>
    </div>
  );
}

function FaqItem({
  faq,
  open,
  onToggle,
}: {
  faq: { question: string; answer: string };
  open: boolean;
  onToggle: () => void;
}) {
  const answerId = useId();

  return (
    <li className={cn("cinema-faq__item", open && "cinema-faq__item--open")}>
      <button
        type="button"
        className="cinema-faq__trigger"
        aria-expanded={open}
        aria-controls={answerId}
        onClick={onToggle}
      >
        <span className="cinema-faq__question">{faq.question}</span>
        <span className="cinema-faq__caret-wrap" aria-hidden>
          <CaretDown className="cinema-faq__caret" weight="bold" />
        </span>
      </button>
      <div id={answerId}>
        <FaqAnswer open={open} answer={faq.answer} />
      </div>
    </li>
  );
}

export function FaqSection({ aiEnabled = true }: { aiEnabled?: boolean }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const items = faqsForDisplay(aiEnabled);

  return (
    <section id="faq" className="cinema-faq">
      <div className="shell cinema-section__shell">
        <Reveal style="fade-up" className="cinema-faq__header">
          <Eyebrow bordered>FAQ</Eyebrow>
          <LineReveal
            delay={100}
            className="cinema-section__title cinema-section__title--center"
            lines={["Questions before you commit."]}
          />
        </Reveal>

        <Reveal delay={160} style="fade-up-scale" className="cinema-panel cinema-faq__panel">
          <ul className="cinema-faq__list">
            {items.map((faq, index) => (
              <FaqItem
                key={faq.question}
                faq={faq}
                open={openIndex === index}
                onToggle={() => setOpenIndex(openIndex === index ? null : index)}
              />
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
