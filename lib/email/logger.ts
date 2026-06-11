export function logEmailFailure({
  to,
  kind,
  error,
}: {
  to: string;
  kind: string;
  error: unknown;
}) {
  console.error(`[email] failed ${kind}`, {
    to,
    error: error instanceof Error ? error.message : error,
  });
}

export function logEmailDevFallback({
  to,
  subject,
  text,
  kind,
}: {
  to: string;
  subject: string;
  text: string;
  kind: string;
}) {
  console.warn(
    `[email] SMTP_HOST is not set — ${kind} was NOT delivered (dev fallback)`,
    { to, subject, text },
  );
}
