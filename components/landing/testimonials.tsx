"use client";

import { Quotes } from "@phosphor-icons/react";

import { FadeIn, Stagger, StaggerItem } from "@/components/common/motion";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";

const testimonials = [
  {
    quote:
      "I swapped my Linktree the same day. One link for my GitHub, blog, and socials — and it actually looks like me.",
    name: "Hamza Iqbal",
    role: "Full-stack developer",
  },
  {
    quote:
      "Clients kept saying my old bio link felt cheap. Atelier made it feel like an extension of my portfolio, not an afterthought.",
    name: "Lena Fischer",
    role: "Brand designer",
  },
  {
    quote:
      "I typed my Instagram handle and the link just worked. Genuinely under three minutes from signup to live page.",
    name: "Marcus Cole",
    role: "Content creator",
  },
  {
    quote:
      "Insight showed me my audience clicks at 9pm. I moved my drops and doubled my click-through in a week.",
    name: "Aaliyah Noor",
    role: "Indie musician",
  },
  {
    quote:
      "One link in my email signature, LinkedIn, and conference slides. Everything in one place — finally.",
    name: "Dr. Sofia Reyes",
    role: "Consultant",
  },
  {
    quote:
      "I've tried every link-in-bio tool. Cladly is the first one that doesn't make me look like everyone else.",
    name: "Tom Beckett",
    role: "Photographer",
  },
];

export function Testimonials() {
  return (
    <section className="py-20 md:py-28">
      <Container>
        <FadeIn className="mx-auto mb-14 max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-clad-copper">
            05 — Trusted by people building online
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-clad-ink md:text-4xl">
            People who stopped settling for a generic bio link.
          </h2>
        </FadeIn>

        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <StaggerItem key={testimonial.name}>
              <Card className="flex h-full flex-col p-6">
                <Quotes
                  className="h-7 w-7 text-clad-accent/40"
                  weight="fill"
                  aria-hidden
                />
                <p className="mt-4 flex-1 text-sm leading-relaxed text-clad-ink">
                  {testimonial.quote}
                </p>
                <div className="mt-6 flex items-center gap-3 border-t border-clad-border pt-4">
                  <Avatar name={testimonial.name} size="sm" />
                  <div>
                    <p className="text-sm font-semibold text-clad-ink">
                      {testimonial.name}
                    </p>
                    <p className="text-xs text-clad-ink-muted">{testimonial.role}</p>
                  </div>
                </div>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}
