import { renderEmailLayout } from "@/lib/email/templates/base";
import { siteConfig } from "@/lib/seo/site";

type WelcomeEmailProps = {
  name: string;
};

export function renderWelcomeEmail({ name }: WelcomeEmailProps) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  return renderEmailLayout({
    preview: "You're in — grow your presence from one link.",
    title: "Welcome to Cladly",
    body: `Hi ${name},<br /><br />You're in. Cladly brings all your social profiles, content, and links together in one beautiful page — so people can discover, follow, and connect with you wherever they find you online.<br /><br />Pick a look, add your links, and publish at cladly.bio/yourname in minutes.`,
    cta: {
      label: "Open your dashboard",
      href: `${appUrl}/dashboard`,
    },
    footerNote: siteConfig.tagline,
  });
}
