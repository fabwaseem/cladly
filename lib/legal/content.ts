import type { LegalSection } from "@/components/legal/legal-document";
import { legalConfig, legalRoutes } from "@/lib/legal/config";

const { companyName, productName, websiteUrl, supportEmail, privacyEmail, billingProvider } =
  legalConfig;

export const termsOfServiceSections: LegalSection[] = [
  {
    id: "agreement",
    title: "1. Agreement to these terms",
    paragraphs: [
      `These Terms of Service ("Terms") govern your access to and use of ${productName} (${websiteUrl}), including our website, dashboard, and hosted link-in-bio pages (collectively, the "Service").`,
      `By creating an account or using the Service, you agree to these Terms. If you do not agree, do not use ${productName}.`,
    ],
  },
  {
    id: "service",
    title: "2. The Service",
    paragraphs: [
      `${productName} is an online software platform that lets you create and publish link-in-bio pages for your social profiles, content, and links, manage content blocks, view analytics, and use optional AI-assisted tools on paid plans.`,
      "We may update, improve, or discontinue features at any time. During beta periods, features may be offered at no charge or with different limits than published pricing.",
    ],
  },
  {
    id: "accounts",
    title: "3. Accounts and eligibility",
    paragraphs: [
      "You must be at least 16 years old to use the Service. You are responsible for keeping your login credentials secure and for all activity under your account.",
      "You agree to provide accurate account information and to notify us promptly if you suspect unauthorized access.",
    ],
  },
  {
    id: "acceptable-use",
    title: "4. Acceptable use",
    paragraphs: ["You agree not to use the Service to:"],
    bullets: [
      "Publish illegal, fraudulent, harassing, hateful, or infringing content",
      "Distribute malware, phishing pages, or deceptive schemes",
      "Send spam or collect personal data without lawful basis and consent",
      "Attempt to probe, scan, or compromise the security of the Service",
      "Resell or sublicense the Service except as expressly permitted",
      "Misrepresent your identity or impersonate another person or organization",
    ],
  },
  {
    id: "your-content",
    title: "5. Your content",
    paragraphs: [
      "You retain ownership of content you upload or publish through the Service, including profile text, links, images, and subscriber data you collect through your page.",
      `You grant ${companyName} a limited license to host, display, and process your content solely to operate and improve the Service.`,
      "You are solely responsible for the content on your public page and for complying with applicable laws, including marketing, privacy, and data-protection rules for any email collection or contact forms you enable.",
    ],
  },
  {
    id: "subscriptions",
    title: "6. Subscriptions and billing",
    paragraphs: [
      `${productName} offers free and paid subscription plans. Paid plans are billed on a recurring monthly or annual basis unless canceled.`,
      `Checkout, payment processing, invoicing, tax calculation, and subscription management for paid plans are provided by ${billingProvider}, our Merchant of Record. When you purchase a paid plan, you also agree to Paddle's applicable buyer terms and policies.`,
      "Prices are shown before checkout and may change for new purchases. If we change pricing for an existing subscription, we will provide reasonable notice where required.",
      "You can cancel a subscription at any time from your billing settings. Cancellation stops future renewals; access generally continues until the end of the current billing period unless otherwise stated at checkout.",
    ],
  },
  {
    id: "ai",
    title: "7. AI features",
    paragraphs: [
      "Some plans include AI-assisted tools for skins, SEO suggestions, and page enhancement. AI output may be inaccurate or incomplete. You are responsible for reviewing and approving anything you publish.",
      "AI usage is subject to monthly credit limits per plan. We may throttle or suspend AI access to prevent abuse.",
    ],
  },
  {
    id: "termination",
    title: "8. Suspension and termination",
    paragraphs: [
      "We may suspend or terminate your account if you violate these Terms, create risk for other users, or if required by law.",
      "You may delete your account at any time from settings. Upon termination, your right to use the Service ends, though some provisions of these Terms will survive.",
    ],
  },
  {
    id: "disclaimers",
    title: "9. Disclaimers",
    paragraphs: [
      `The Service is provided "as is" and "as available" without warranties of any kind, whether express or implied, including merchantability, fitness for a particular purpose, and non-infringement.`,
      "We do not guarantee uninterrupted availability, error-free operation, or specific business results from using your link-in-bio page.",
    ],
  },
  {
    id: "liability",
    title: "10. Limitation of liability",
    paragraphs: [
      `To the maximum extent permitted by law, ${companyName} will not be liable for any indirect, incidental, special, consequential, or punitive damages, or for loss of profits, data, goodwill, or business opportunities arising from your use of the Service.`,
      `Our total liability for any claim relating to the Service is limited to the greater of (a) the amount you paid ${companyName} in the twelve months before the claim or (b) USD $100.`,
    ],
  },
  {
    id: "changes",
    title: "11. Changes to these Terms",
    paragraphs: [
      "We may update these Terms from time to time. If changes are material, we will provide notice through the Service or by email where appropriate.",
      "Continued use after the effective date of updated Terms constitutes acceptance of the revised Terms.",
    ],
  },
  {
    id: "contact",
    title: "12. Contact",
    paragraphs: [
      `Questions about these Terms can be sent to ${supportEmail}.`,
      `See also our Privacy Policy at ${websiteUrl}${legalRoutes.privacy} and Refund Policy at ${websiteUrl}${legalRoutes.refund}.`,
    ],
  },
];

export const privacyPolicySections: LegalSection[] = [
  {
    id: "overview",
    title: "1. Overview",
    paragraphs: [
      `This Privacy Policy explains how ${companyName} ("we", "us") collects, uses, and shares information when you use ${productName} (${websiteUrl}).`,
      "We build tools for creators and professionals to publish link-in-bio pages. We only collect information needed to run the Service, improve it, and support paying customers.",
    ],
  },
  {
    id: "collect",
    title: "2. Information we collect",
    paragraphs: ["Depending on how you use the Service, we may collect:"],
    bullets: [
      "Account information such as name, email address, and authentication identifiers",
      "Profile and page content you create, including links, images, blocks, and SEO settings",
      "Usage and analytics data such as page views, link clicks, device/browser type, and referring URLs",
      "Audience data you collect through newsletter or contact blocks on your page, including subscriber emails and messages visitors submit to you",
      "Billing-related identifiers from our payment provider (for example, customer and subscription IDs). We do not store full payment card numbers",
      "Support communications and feedback you send us",
      "Technical logs for security, debugging, and abuse prevention",
    ],
  },
  {
    id: "use",
    title: "3. How we use information",
    paragraphs: ["We use information to:"],
    bullets: [
      "Provide, secure, and maintain your account and published pages",
      "Process subscriptions and deliver paid plan features",
      "Show analytics and audience tools in your dashboard",
      "Send transactional emails such as verification codes, receipts, and account notices",
      "Improve the Service, diagnose issues, and prevent fraud or abuse",
      "Comply with legal obligations and enforce our Terms of Service",
    ],
  },
  {
    id: "legal-bases",
    title: "4. Legal bases (EEA/UK users)",
    paragraphs: [
      "Where GDPR or similar laws apply, we process personal data based on contract performance (providing the Service), legitimate interests (security, analytics, product improvement), consent where required (for example, optional marketing), and legal obligation.",
    ],
  },
  {
    id: "sharing",
    title: "5. How we share information",
    paragraphs: [
      "We do not sell your personal information. We share information only as described below:",
    ],
    bullets: [
      `Service providers that help us operate ${productName}, such as hosting, email delivery, analytics, and AI processing providers`,
      `${billingProvider}, which processes payments, invoices, and subscription lifecycle events as Merchant of Record`,
      "Authentication providers if you choose to sign in with a third party such as Google",
      "Authorities or other parties when required by law or to protect rights, safety, and security",
      "A successor entity in connection with a merger, acquisition, or asset sale, subject to this Policy",
    ],
  },
  {
    id: "public-pages",
    title: "6. Public pages and visitor data",
    paragraphs: [
      "Content you publish on your link-in-bio page is public by design. Visitors may view your profile, links, and any information you choose to display.",
      "If you enable newsletter signup or contact forms, you act as the controller of visitor submissions collected on your page. We process that data on your behalf to deliver it to your dashboard and, where applicable, export tools.",
    ],
  },
  {
    id: "cookies",
    title: "7. Cookies and similar technologies",
    paragraphs: [
      "We use essential cookies and local storage for authentication, preferences, and security.",
      "With your consent where required, we may use analytics tools to understand how the marketing site and product are used.",
      "You can control cookies through your browser settings. Disabling essential cookies may affect login and core functionality.",
    ],
  },
  {
    id: "retention",
    title: "8. Data retention",
    paragraphs: [
      "We retain account and page data while your account is active and for a reasonable period afterward to resolve disputes, comply with law, and maintain backups.",
      "You may delete your account from settings. Some logs or billing records may be retained longer where required for legal, tax, or fraud-prevention purposes.",
    ],
  },
  {
    id: "rights",
    title: "9. Your rights and choices",
    paragraphs: [
      "Depending on your location, you may have rights to access, correct, delete, restrict, or port your personal data, and to object to certain processing.",
      `To exercise these rights, contact ${privacyEmail}. We may need to verify your identity before responding.`,
      "You can update account details in dashboard settings and unsubscribe from marketing emails using the link in those messages.",
    ],
  },
  {
    id: "transfers",
    title: "10. International transfers",
    paragraphs: [
      "We may process information in countries other than where you live. When we transfer personal data internationally, we use appropriate safeguards such as standard contractual clauses where required.",
    ],
  },
  {
    id: "children",
    title: "11. Children",
    paragraphs: [
      "The Service is not directed to children under 16, and we do not knowingly collect personal information from them. Contact us if you believe a child has provided us data.",
    ],
  },
  {
    id: "changes-privacy",
    title: "12. Changes to this Policy",
    paragraphs: [
      "We may update this Privacy Policy from time to time. Material changes will be posted on this page with an updated date.",
    ],
  },
  {
    id: "contact-privacy",
    title: "13. Contact",
    paragraphs: [
      `Privacy questions or requests: ${privacyEmail}`,
      `General support: ${supportEmail}`,
    ],
  },
];

export const refundPolicySections: LegalSection[] = [
  {
    id: "overview-refund",
    title: "1. Overview",
    paragraphs: [
      `This Refund Policy explains how cancellations, renewals, and refunds work for paid ${productName} subscriptions.`,
      `Paid subscriptions are sold by ${billingProvider}, which acts as Merchant of Record. Your payment method will show a charge from Paddle or the payment descriptor shown at checkout.`,
    ],
  },
  {
    id: "plans",
    title: "2. Plans covered",
    paragraphs: [
      "This policy applies to recurring paid plans such as Pro and Studio, purchased monthly or annually through our website checkout.",
      "The free Launch plan does not involve payment and is not subject to refunds.",
    ],
  },
  {
    id: "trials",
    title: "3. Free trials",
    paragraphs: [
      "If a free trial is offered at checkout, you will not be charged until the trial ends unless you cancel before the trial period expires.",
      "When a trial converts to a paid subscription, the first charge begins the current billing period for refund purposes.",
    ],
  },
  {
    id: "cancellation",
    title: "4. Cancellation",
    paragraphs: [
      "You can cancel your subscription at any time from Dashboard → Billing → Manage billing.",
      "After cancellation, your plan remains active until the end of the current billing period unless otherwise stated at checkout. We do not provide partial refunds for unused time in a billing period after cancellation, except where required by law.",
    ],
  },
  {
    id: "refunds",
    title: "5. Refund eligibility",
    paragraphs: [
      "Because the Service delivers immediate access to digital features, fees are generally non-refundable once a billing period has started.",
      "We may approve a refund in the following situations:",
    ],
    bullets: [
      "You were charged after canceling and we or Paddle can verify the cancellation timing",
      "A duplicate or erroneous charge occurred",
      "You request a refund within 14 days of your first paid charge for a new subscription and have not made substantial use of paid-only features",
      "A refund is required under applicable consumer protection law in your country",
    ],
  },
  {
    id: "how-to-request",
    title: "6. How to request a refund",
    paragraphs: [
      `Email ${supportEmail} from the address on your account. Include your account email, plan name, charge date, and a brief reason for the request.`,
      "Approved refunds are processed through Paddle back to your original payment method. Timing depends on your bank or card issuer and may take 5–10 business days.",
    ],
  },
  {
    id: "chargebacks",
    title: "7. Chargebacks and disputes",
    paragraphs: [
      "If you have a billing issue, contact us first so we can resolve it quickly. Unauthorized chargebacks may result in account suspension while the dispute is investigated.",
    ],
  },
  {
    id: "tax",
    title: "8. Taxes and invoices",
    paragraphs: [
      "Applicable taxes are calculated at checkout by Paddle. Invoices and receipts are available through the billing portal linked from your account.",
    ],
  },
  {
    id: "changes-refund",
    title: "9. Changes to this policy",
    paragraphs: [
      "We may update this Refund Policy from time to time. The version on this page applies to purchases made after the updated date shown above.",
    ],
  },
  {
    id: "contact-refund",
    title: "10. Contact",
    paragraphs: [
      `Billing support: ${supportEmail}`,
      `Terms of Service: ${websiteUrl}${legalRoutes.terms}`,
      `Privacy Policy: ${websiteUrl}${legalRoutes.privacy}`,
    ],
  },
];
