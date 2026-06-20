import Link from "next/link";

import { BlogProse } from "@/components/blog/prose";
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
    <Container className={cn("py-12 md:py-16", className)}>
      <article>
        <header>
          <p className="font-mono text-xs uppercase tracking-widest text-clad-copper">
            Legal
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-clad-ink md:text-4xl lg:text-[2.75rem] lg:leading-tight">
            {title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-clad-ink-muted">
            {description}
          </p>
          <p className="mt-4 text-sm text-clad-ink-muted">
            Last updated: {legalConfig.lastUpdated}
          </p>
        </header>

        <div className="mt-8">
          <BlogProse>
            {sections.map((section) => (
              <section key={section.id} id={section.id}>
                <h2>{section.title}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {section.bullets?.length ? (
                  <ul>
                    {section.bullets.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </BlogProse>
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
      </article>
    </Container>
  );
}
