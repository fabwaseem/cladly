import type { Metadata } from "next";

import { LegalDocument } from "@/components/legal/legal-document";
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
    <LegalDocument
      title="Refund Policy"
      description={`How cancellations, renewals, and refunds work for paid ${legalConfig.productName} plans.`}
      sections={refundPolicySections}
    />
  );
}
