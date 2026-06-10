import { renderEmailLayout } from "@/lib/email/templates/base";

type WelcomeEmailProps = {
  name: string;
};

export function renderWelcomeEmail({ name }: WelcomeEmailProps) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  return renderEmailLayout({
    preview: "Welcome to Cladly — pick your profession and wear your link.",
    title: "Welcome to Cladly",
    body: `Hi ${name},<br /><br />You're in. Cladly is built for professionals who want a link-in-bio that actually fits the work they do.<br /><br />Pick your skin, add your links, and publish your page in minutes.`,
    cta: {
      label: "Go to dashboard",
      href: `${appUrl}/dashboard`,
    },
    footerNote: "Pick your profession. Wear your link.",
  });
}
