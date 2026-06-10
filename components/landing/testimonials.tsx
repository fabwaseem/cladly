"use client";

import { Quotes } from "@phosphor-icons/react";

import { FadeIn, Stagger, StaggerItem } from "@/components/common/motion";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";

const testimonials = [
  {
    quote:
      "I replaced my generic link list the day I found Cladly. The Terminal skin looks like it was built just for devs — because it was.",
    name: "Hamza Iqbal",
    role: "Full-stack developer",
  },
  {
    quote:
      "Clients kept telling me my old link page felt cheap. Atelier made my bio feel like an extension of my portfolio.",
    name: "Lena Fischer",
    role: "Brand designer",
  },
  {
    quote:
      "Setup genuinely took under three minutes. I typed my Instagram handle and the link just… worked.",
    name: "Marcus Cole",
    role: "Content creator",
  },
  {
    quote:
      "The insights page told me my audience clicks at 9pm. I moved my drops and doubled my click-through in a week.",
    name: "Aaliyah Noor",
    role: "Indie musician",
  },
  {
    quote:
      "One link in my email signature, my LinkedIn, my conference slides. Everything in one place, finally.",
    name: "Dr. Sofia Reyes",
    role: "Consultant",
  },
  {
    quote:
      "I've tried every link-in-bio tool out there. Cladly is the first one that doesn't look like every other one.",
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
            05 — Loved by professionals
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-clad-ink md:text-4xl">
            People who mean business use Cladly.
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
