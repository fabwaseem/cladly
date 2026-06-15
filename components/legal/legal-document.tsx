import Link from "next/link";

import { Container } from "@/components/ui/container";
import { legalConfig } from "@/lib/legal/config";
import { cn } from "@/lib/utils";

export type LegalSection = {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

type LegalDocumentProps = {
  title: string;
  description: string;
  sections: LegalSection[];
  className?: string;
};

export function LegalDocument({
  title,
  description,
  sections,
  className,
}: LegalDocumentProps) {
  return (
    <article className={cn("py-12 md:py-16", className)}>
      <Container className="max-w-3xl">
        <header className="border-b border-clad-border pb-8">
          <p className="font-mono text-xs uppercase tracking-widest text-clad-copper">
            Legal
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-clad-ink md:text-4xl">
            {title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-clad-ink-muted">
            {description}
          </p>
          <p className="mt-4 text-sm text-clad-ink-muted">
            Last updated: {legalConfig.lastUpdated}
          </p>
        </header>

        <div className="divide-y divide-clad-border">
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="py-8">
              <h2 className="font-display text-xl font-semibold text-clad-ink md:text-2xl">
                {section.title}
              </h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-clad-ink-muted">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {section.bullets?.length ? (
                  <ul className="list-disc space-y-2 pl-5">
                    {section.bullets.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </section>
          ))}
        </div>

        <footer className="mt-8 rounded-clad-lg border border-clad-border bg-clad-surface-2/50 p-6 text-sm text-clad-ink-muted">
          <p>
            Questions about these terms? Contact us at{" "}
            <Link
              href={`mailto:${legalConfig.supportEmail}`}
              className="font-medium text-clad-accent hover:underline"
            >
              {legalConfig.supportEmail}
            </Link>
            .
          </p>
        </footer>
      </Container>
    </article>
  );
}
