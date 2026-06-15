import { siteConfig } from "@/lib/seo/site";

export const legalConfig = {
  companyName: "Cladly",
  productName: siteConfig.name,
  websiteUrl: siteConfig.url,
  supportEmail: "support@cladly.bio",
  privacyEmail: "privacy@cladly.bio",
  billingProvider: "Paddle.com",
  lastUpdated: "June 15, 2026",
  governingLaw: "the laws of the jurisdiction in which Cladly operates",
} as const;

export const legalRoutes = {
  terms: "/terms-of-service",
  privacy: "/privacy-policy",
  refund: "/refund-policy",
} as const;
