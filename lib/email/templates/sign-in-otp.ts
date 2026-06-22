import { renderEmailLayout, renderOtpBlock } from "@/lib/email/templates/base";

type SignInOtpEmailProps = {
  name?: string;
  otp: string;
};

export function renderSignInOtpEmail({ name, otp }: SignInOtpEmailProps) {
  const greeting = name ? `Hi ${name},` : "Hi there,";

  return renderEmailLayout({
    preview: `Your Cladly sign-in code is ${otp}`,
    title: "Sign in to Cladly",
    body: `${greeting}<br /><br />Use this one-time code to sign in. It expires in 5 minutes.<br /><br />${renderOtpBlock(otp)}`,
    footerNote: "If you didn't request this code, you can ignore this email.",
  });
}
