import {
  getEmailTransporter,
  getFromAddress,
  isSmtpConfigured,
} from "@/lib/email/client";
import { logEmailDevFallback, logEmailFailure } from "@/lib/email/logger";
import { renderPasswordChangedEmail } from "@/lib/email/templates/password-changed";
import { renderPasswordResetOtpEmail } from "@/lib/email/templates/password-reset-otp";
import { renderSignInOtpEmail } from "@/lib/email/templates/sign-in-otp";
import { renderVerificationOtpEmail } from "@/lib/email/templates/verification-otp";
import { renderWelcomeEmail } from "@/lib/email/templates/welcome";

type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  text: string;
  kind: string;
};

async function deliverEmail({ to, subject, html, text, kind }: SendEmailInput) {
  const transporter = getEmailTransporter();

  if (!transporter) {
    logEmailDevFallback({ to, subject, text, kind });
    return { delivered: false as const, mode: "dev" as const };
  }

  try {
    const result = await transporter.sendMail({
      from: getFromAddress(),
      to,
      subject,
      html,
      text,
    });

    return { delivered: true as const, mode: "smtp" as const, messageId: result.messageId };
  } catch (error) {
    logEmailFailure({ to, kind, error });
    throw error;
  }
}

export async function sendSignInOtpEmail({
  email,
  otp,
  name,
}: {
  email: string;
  otp: string;
  name?: string;
}) {
  const html = renderSignInOtpEmail({ otp, name });
  const text = `Your Cladly sign-in code is ${otp}. It expires in 5 minutes.`;

  return deliverEmail({
    to: email,
    subject: "Your Cladly sign-in code",
    html,
    text,
    kind: "sign-in-otp",
  });
}

export async function sendVerificationOtpEmail({
  email,
  otp,
  name,
}: {
  email: string;
  otp: string;
  name?: string;
}) {
  const html = renderVerificationOtpEmail({ otp, name });
  const text = `Your Cladly verification code is ${otp}. It expires in 5 minutes.`;

  return deliverEmail({
    to: email,
    subject: "Verify your Cladly email",
    html,
    text,
    kind: "verification-otp",
  });
}

export async function sendPasswordResetOtpEmail({
  email,
  otp,
  name,
}: {
  email: string;
  otp: string;
  name?: string;
}) {
  const html = renderPasswordResetOtpEmail({ otp, name });
  const text = `Your Cladly password reset code is ${otp}. It expires in 5 minutes.`;

  return deliverEmail({
    to: email,
    subject: "Reset your Cladly password",
    html,
    text,
    kind: "password-reset-otp",
  });
}

export async function sendWelcomeEmail({
  email,
  name,
}: {
  email: string;
  name: string;
}) {
  const html = renderWelcomeEmail({ name });
  const text = `Welcome to Cladly, ${name}. Grow your presence. Own your audience.`;

  return deliverEmail({
    to: email,
    subject: "Welcome to Cladly",
    html,
    text,
    kind: "welcome",
  });
}

export async function sendPasswordChangedEmail({
  email,
  name,
}: {
  email: string;
  name: string;
}) {
  const html = renderPasswordChangedEmail({ name });
  const text = `Hi ${name}, your Cladly password was changed successfully.`;

  return deliverEmail({
    to: email,
    subject: "Your Cladly password was changed",
    html,
    text,
    kind: "password-changed",
  });
}

export async function verifySmtpConnection() {
  if (!isSmtpConfigured()) {
    return false;
  }

  const transporter = getEmailTransporter();
  if (!transporter) return false;

  try {
    await transporter.verify();
    return true;
  } catch (error) {
    console.error("[email] SMTP connection failed", {
      host: process.env.SMTP_HOST,
      error: error instanceof Error ? error.message : error,
    });
    return false;
  }
}
