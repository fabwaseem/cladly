import nodemailer from "nodemailer";
import type SMTPTransport from "nodemailer/lib/smtp-transport";

let transporter: nodemailer.Transporter<SMTPTransport.SentMessageInfo> | null =
  null;

export function isSmtpConfigured() {
  return Boolean(process.env.SMTP_HOST?.trim());
}

export function getEmailTransporter() {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST?.trim();
  if (!host) return null;

  const port = Number(process.env.SMTP_PORT ?? 587);
  const secure = process.env.SMTP_SECURE === "true";

  transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASSWORD
        ? {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD,
          }
        : undefined,
  });

  return transporter;
}

export function getFromAddress() {
  const name = process.env.SMTP_FROM_NAME ?? "Cladly";
  const email =
    process.env.SMTP_FROM_EMAIL?.trim() ||
    process.env.SMTP_USER?.trim() ||
    "noreply@cladly.bio";
  return `"${name}" <${email}>`;
}
