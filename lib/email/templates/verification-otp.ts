import { renderEmailLayout, renderOtpBlock } from "@/lib/email/templates/base";

type VerificationOtpEmailProps = {
  name?: string;
  otp: string;
};

export function renderVerificationOtpEmail({ name, otp }: VerificationOtpEmailProps) {
  const greeting = name ? `Hi ${name},` : "Hi there,";

  return renderEmailLayout({
    preview: `Your Cladly verification code is ${otp}`,
    title: "Verify your email",
    body: `${greeting}<br /><br />Use this one-time code to verify your email and finish setting up your Cladly page. It expires in 5 minutes.<br /><br />${renderOtpBlock(otp)}`,
    footerNote:
      "If you didn't create a Cladly account, you can ignore this email.",
  });
}
