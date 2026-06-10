"use client";

import type { Icon } from "@phosphor-icons/react";

import { Badge } from "@/components/ui/badge";

type ComingSoonProps = {
  icon: Icon;
  title: string;
  description: string;
};

export function ComingSoon({ icon: IconComponent, title, description }: ComingSoonProps) {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-md flex-col items-center justify-center text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-clad-lg border border-clad-border bg-clad-surface text-clad-accent shadow-[0_8px_32px_var(--clad-shadow-layer)]">
        <IconComponent className="h-8 w-8" weight="duotone" />
      </div>
      <h1 className="mt-6 font-display text-2xl font-bold tracking-tight text-clad-ink sm:text-3xl">
        {title}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-clad-ink-muted">{description}</p>
      <Badge variant="pro" className="mt-6">
        Coming soon
      </Badge>
    </div>
  );
}
