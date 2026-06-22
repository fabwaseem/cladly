import type { Metadata } from "next";

import { CinematicLegalDocument } from "@/components/landing/cinematic/cinematic-legal-document";
import { privacyPolicySections } from "@/lib/legal/content";
import { legalConfig } from "@/lib/legal/config";
import { siteConfig } from "@/lib/seo/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${siteConfig.name} collects, uses, and protects your personal information when you use our platform to grow and connect with your audience.`,
  alternates: {
    canonical: "/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <CinematicLegalDocument
      title="Privacy Policy"
      description={`This policy describes what data ${legalConfig.productName} collects, why we collect it, and the choices you have.`}
      sections={privacyPolicySections}
    />
  );
}
