import Link from "next/link";

import { HeroEffects } from "@/components/landing/hero-effects";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/lib/seo/site";

const stats = [
  { value: "10k+", label: "Pages created" },
  { value: "14+", label: "Skins" },
  { value: "∞", label: "Links per page" },
  { value: "<3 min", label: "To publish" },
];

function SparkleIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 256 256"
      fill="currentColor"
      aria-hidden
    >
      <path d="M248,56a8,8,0,0,1-8,8H192v48a8,8,0,0,1-16,0V64H128a8,8,0,0,1,0-16h48V0a8,8,0,0,1,16,0V48h48A8,8,0,0,1,248,56Z" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 256 256"
      fill="currentColor"
      aria-hidden
    >
      <path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z" />
    </svg>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-20 pt-16 md:pb-28 md:pt-24">
      <HeroEffects />

      <Container className="relative text-center">
        <div className="hero-stagger">
          <div className="hero-stagger-item mb-6 inline-flex items-center gap-2 rounded-full border border-clad-copper/30 bg-clad-copper/10 px-4 py-1.5 font-mono text-[11px] uppercase tracking-widest text-clad-copper">
            <SparkleIcon />
            One link. Your whole presence.
          </div>

          <h1 className="mx-auto max-w-4xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-clad-ink sm:text-5xl md:text-6xl lg:text-7xl">
            Your audience is growing.{" "}
            <span className="clad-text-gradient">Your bio link should too.</span>
          </h1>

          <p className="hero-stagger-item mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-clad-ink-muted md:text-xl">
            {siteConfig.description}
          </p>

          <div className="hero-stagger-item mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button size="lg" asChild>
              <Link href="/signup">
                Create your page — free
                <ArrowRightIcon />
              </Link>
            </Button>
            <Button variant="secondary" size="lg" asChild>
              <Link href="#how-it-works">See how it works</Link>
            </Button>
          </div>

          <p className="hero-stagger-item mt-12 font-display text-sm font-bold tracking-wide text-clad-accent">
            {siteConfig.tagline}
          </p>

          <dl className="hero-stagger-item mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-clad-lg border border-clad-border bg-clad-border sm:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col-reverse bg-clad-surface/85 px-4 py-5 backdrop-blur-sm"
              >
                <dt className="mt-1 font-mono text-[10px] uppercase tracking-widest text-clad-ink-muted">
                  {stat.label}
                </dt>
                <dd className="font-display text-2xl font-extrabold text-clad-ink md:text-3xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </section>
  );
}
