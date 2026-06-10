type EmailLayoutProps = {
  preview: string;
  title: string;
  body: string;
  cta?: { label: string; href: string };
  footerNote?: string;
};

export function renderEmailLayout({
  preview,
  title,
  body,
  cta,
  footerNote,
}: EmailLayoutProps) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <title>${title}</title>
  </head>
  <body style="margin:0;padding:0;background:#e8e2d8;font-family:'Segoe UI',Helvetica,Arial,sans-serif;color:#12100e;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preview}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#e8e2d8;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#fffcf8;border:1px solid rgba(18,16,14,0.1);border-radius:22px;overflow:hidden;">
            <tr>
              <td style="padding:28px 28px 12px;">
                <div style="font-size:13px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#5b4fe8;">Cladly</div>
                <h1 style="margin:12px 0 0;font-size:28px;line-height:1.15;font-weight:800;color:#12100e;">${title}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 28px 0;font-size:16px;line-height:1.65;color:#6b6560;">
                ${body}
              </td>
            </tr>
            ${
              cta
                ? `<tr>
              <td style="padding:28px;">
                <a href="${cta.href}" style="display:inline-block;background:linear-gradient(135deg,#5b4fe8,#7b5fe8);color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:14px 24px;border-radius:999px;">
                  ${cta.label}
                </a>
              </td>
            </tr>`
                : ""
            }
            <tr>
              <td style="padding:0 28px 28px;font-size:13px;line-height:1.6;color:#9a948c;">
                ${footerNote ?? `You received this email because you have a Cladly account. If this wasn't you, you can safely ignore it.`}
                <br /><br />
                <a href="${appUrl}" style="color:#5b4fe8;text-decoration:none;">cladly.bio</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function renderOtpBlock(otp: string) {
  return `<div style="margin:24px 0;padding:18px 20px;border-radius:14px;background:#f3ede4;border:1px dashed rgba(91,79,232,0.25);text-align:center;">
    <div style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#6b6560;margin-bottom:8px;">Your code</div>
    <div style="font-size:34px;font-weight:800;letter-spacing:0.28em;color:#12100e;font-family:Consolas,Monaco,monospace;">${otp}</div>
  </div>`;
}
