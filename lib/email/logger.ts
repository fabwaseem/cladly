type EmailLogContext = {
  to: string;
  subject: string;
  kind: string;
  mode: "smtp" | "dev";
};

export function logEmailAttempt({ to, subject, kind, mode }: EmailLogContext) {
  console.info(`[email] sending ${kind} via ${mode}`, {
    to,
    subject,
  });
}

export function logEmailSuccess({
  to,
  kind,
  messageId,
}: {
  to: string;
  kind: string;
  messageId?: string;
}) {
  console.info(`[email] sent ${kind}`, { to, messageId });
}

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
    stack: error instanceof Error ? error.stack : undefined,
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
