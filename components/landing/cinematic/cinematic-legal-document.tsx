"use client";

import Link from "next/link";

import { BlogProse } from "@/components/blog/prose";
import type { LegalSection } from "@/components/legal/legal-document";
import { legalConfig } from "@/lib/legal/config";

import { MarketingPageHeader } from "./marketing-page-header";
import { Reveal } from "./ui/reveal";

type CinematicLegalDocumentProps = {
  title: string;
  description: string;
  sections: LegalSection[];
};

export function CinematicLegalDocument({
  title,
  description,
  sections,
}: CinematicLegalDocumentProps) {
  return (
    <section className="cinema-marketing-page">
      <div className="shell cinema-section__shell cinema-section__shell--tight">
        <article className="cinema-legal-article">
          <MarketingPageHeader
            eyebrow="Legal"
            title={title}
            lede={description}
            meta={`Last updated: ${legalConfig.lastUpdated}`}
          />

          <Reveal ready delay={280} style="fade-up" className="cinema-legal-article__content">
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

              <footer className="cinema-legal-contact">
                <p>
                  Questions about these terms? Contact us at{" "}
                  <Link href={`mailto:${legalConfig.supportEmail}`}>
                    {legalConfig.supportEmail}
                  </Link>
                  .
                </p>
              </footer>
            </BlogProse>
          </Reveal>
        </article>
      </div>
    </section>
  );
}
