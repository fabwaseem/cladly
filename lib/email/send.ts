import { getEmailTransporter, getFromAddress } from "@/lib/email/client";
import { renderPasswordChangedEmail } from "@/lib/email/templates/password-changed";
import { renderPasswordResetOtpEmail } from "@/lib/email/templates/password-reset-otp";
import { renderVerificationOtpEmail } from "@/lib/email/templates/verification-otp";
import { renderWelcomeEmail } from "@/lib/email/templates/welcome";

type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

async function deliverEmail({ to, subject, html, text }: SendEmailInput) {
  const transporter = getEmailTransporter();

  if (!transporter) {
    console.info("[email:dev]", { to, subject, text });
    return;
  }

  await transporter.sendMail({
    from: getFromAddress(),
    to,
    subject,
    html,
    text,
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

  await deliverEmail({
    to: email,
    subject: "Verify your Cladly email",
    html,
    text,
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

  await deliverEmail({
    to: email,
    subject: "Reset your Cladly password",
    html,
    text,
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
  const text = `Welcome to Cladly, ${name}. Pick your profession and wear your link.`;

  await deliverEmail({
    to: email,
    subject: "Welcome to Cladly",
    html,
    text,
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

  await deliverEmail({
    to: email,
    subject: "Your Cladly password was changed",
    html,
    text,
  });
}
