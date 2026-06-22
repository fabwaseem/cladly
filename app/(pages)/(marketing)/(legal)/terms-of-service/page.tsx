import type { Metadata } from "next";

import { CinematicLegalDocument } from "@/components/landing/cinematic/cinematic-legal-document";
import { termsOfServiceSections } from "@/lib/legal/content";
import { legalConfig } from "@/lib/legal/config";
import { siteConfig } from "@/lib/seo/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of Service for ${siteConfig.name} — rules for using our platform, subscriptions, and hosted pages.`,
  alternates: {
    canonical: "/terms-of-service",
  },
};

export default function TermsOfServicePage() {
  return (
    <CinematicLegalDocument
      title="Terms of Service"
      description={`Please read these terms carefully before using ${legalConfig.productName}. They explain your rights, responsibilities, and how our service works.`}
      sections={termsOfServiceSections}
    />
  );
}
