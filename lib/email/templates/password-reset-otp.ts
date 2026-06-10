import { renderEmailLayout, renderOtpBlock } from "@/lib/email/templates/base";

type PasswordResetOtpEmailProps = {
  name?: string;
  otp: string;
};

export function renderPasswordResetOtpEmail({
  name,
  otp,
}: PasswordResetOtpEmailProps) {
  const greeting = name ? `Hi ${name},` : "Hi there,";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  return renderEmailLayout({
    preview: `Your Cladly password reset code is ${otp}`,
    title: "Reset your password",
    body: `${greeting}<br /><br />We received a request to reset your Cladly password. Enter this code on the reset page. It expires in 5 minutes.<br /><br />${renderOtpBlock(otp)}`,
    cta: {
      label: "Reset password",
      href: `${appUrl}/reset-password`,
    },
    footerNote:
      "If you didn't request a password reset, you can safely ignore this email.",
  });
}
