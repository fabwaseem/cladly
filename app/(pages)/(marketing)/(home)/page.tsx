import type { Metadata } from "next";

import { faqsForDisplay } from "@/components/landing/faq-data";
import { LandingPage } from "@/components/landing/landing-page";
import { JsonLd } from "@/components/seo/json-ld";
import { isAiEnabled } from "@/lib/ai/config";
import { isBillingEnabled } from "@/lib/billing/config";
import { siteConfig } from "@/lib/seo/site";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: siteConfig.title,
  description: siteConfig.metaDescription,
  alternates: {
    canonical: "/",
  },
};

const softwareApplicationSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: siteConfig.name,
  url: siteConfig.url,
  description: siteConfig.description,
  applicationCategory: "DesignApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  featureList: [
    "One beautiful page for all your social profiles, links, and content",
    "Unlimited links on every page",
    "Built-in views, clicks, and CTR analytics",
    "Email subscriber collection on Pro",
    "Custom SEO and social share cards per page",
  ],
};

export default function MarketingHomePage() {
  const aiEnabled = isAiEnabled();
  const displayFaqs = faqsForDisplay(aiEnabled);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: displayFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <JsonLd data={softwareApplicationSchema} />
      <JsonLd data={faqSchema} />
      <LandingPage
        aiEnabled={aiEnabled}
        billingEnabled={isBillingEnabled()}
      />
    </>
  );
}
