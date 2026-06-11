import { renderEmailLayout } from "@/lib/email/templates/base";

type WelcomeEmailProps = {
  name: string;
};

export function renderWelcomeEmail({ name }: WelcomeEmailProps) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  return renderEmailLayout({
    preview: "You're in — pick your profession and publish your link.",
    title: "Welcome to Cladly",
    body: `Hi ${name},<br /><br />You're in. Cladly gives you a link-in-bio that actually fits the work you do — not a generic list with your name on it.<br /><br />Pick your skin, add your links, and publish at cladly.bio/yourname in minutes.`,
    cta: {
      label: "Open your dashboard",
      href: `${appUrl}/dashboard`,
    },
    footerNote: "Pick your profession. Wear your link.",
  });
}
