import { renderEmailLayout } from "@/lib/email/templates/base";

type PasswordChangedEmailProps = {
  name: string;
};

export function renderPasswordChangedEmail({ name }: PasswordChangedEmailProps) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  return renderEmailLayout({
    preview: "Your Cladly password was changed successfully.",
    title: "Password updated",
    body: `Hi ${name},<br /><br />Your Cladly password was changed successfully. If you made this change, you're all set.<br /><br />If you didn't change your password, reset it immediately and review your account security.`,
    cta: {
      label: "Sign in to Cladly",
      href: `${appUrl}/login`,
    },
    footerNote:
      "For your security, other active sessions may have been signed out.",
  });
}
