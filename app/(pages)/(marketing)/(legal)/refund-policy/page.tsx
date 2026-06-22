import type { Metadata } from "next";

import { CinematicLegalDocument } from "@/components/landing/cinematic/cinematic-legal-document";
import { refundPolicySections } from "@/lib/legal/content";
import { legalConfig } from "@/lib/legal/config";
import { siteConfig } from "@/lib/seo/site";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: `Refund and cancellation policy for ${siteConfig.name} paid subscriptions, processed through Paddle.`,
  alternates: {
    canonical: "/refund-policy",
  },
};

export default function RefundPolicyPage() {
  return (
    <CinematicLegalDocument
      title="Refund Policy"
      description={`How cancellations, renewals, and refunds work for paid ${legalConfig.productName} plans.`}
      sections={refundPolicySections}
    />
  );
}
