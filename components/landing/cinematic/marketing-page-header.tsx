"use client";

import { Eyebrow } from "./ui/primitives";
import { LineReveal, Reveal } from "./ui/reveal";

type MarketingPageHeaderProps = {
  eyebrow: string;
  title: string | string[];
  lede?: string;
  meta?: string;
};

export function MarketingPageHeader({
  eyebrow,
  title,
  lede,
  meta,
}: MarketingPageHeaderProps) {
  const titleLines = Array.isArray(title) ? title : [title];

  return (
    <header className="cinema-marketing-page__header">
      <Reveal ready style="fade-up">
        <Eyebrow bordered>{eyebrow}</Eyebrow>
      </Reveal>
      <LineReveal
        ready
        as="h1"
        lineStagger={90}
        className="cinema-marketing-page__title"
        lines={titleLines}
      />
      {lede ? (
        <Reveal ready delay={180} style="fade-up">
          <p className="cinema-marketing-page__lede">{lede}</p>
        </Reveal>
      ) : null}
      {meta ? (
        <Reveal ready delay={240} style="fade">
          <p className="cinema-marketing-page__meta">{meta}</p>
        </Reveal>
      ) : null}
    </header>
  );
}
