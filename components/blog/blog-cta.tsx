import Link from "next/link";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type BlogCtaProps = {
  className?: string;
};

export function BlogCta({ className }: BlogCtaProps) {
  return (
    <aside
      className={cn(
        "relative overflow-hidden rounded-clad-xl border border-clad-border bg-clad-surface px-6 py-10 text-center md:px-10 md:py-12",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 clad-hero-glow"
        aria-hidden
      />
      <div className="relative">
        <p className="font-display text-xl font-bold tracking-tight text-clad-ink md:text-2xl">
          Ready to upgrade your bio link?
        </p>
        <p className="mx-auto mt-3 max-w-md text-sm text-clad-ink-muted md:text-base">
          Create a beautiful link-in-bio page that converts visitors into
          followers, clients, and fans.
        </p>
        <div className="mt-6">
          <Button size="lg" asChild>
            <Link href="https://cladly.bio/signup">
              Create your free Cladly page →
            </Link>
          </Button>
        </div>
      </div>
    </aside>
  );
}
