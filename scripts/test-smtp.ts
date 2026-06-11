import "dotenv/config";

import {
  sendVerificationOtpEmail,
  verifySmtpConnection,
} from "../lib/email/send";

async function main() {
  const ok = await verifySmtpConnection();
  console.log("verify:", ok);

  if (!ok) {
    process.exit(1);
  }

  const to = process.env.SMTP_USER;
  if (!to) {
    console.error("SMTP_USER is required for test send");
    process.exit(1);
  }

  const result = await sendVerificationOtpEmail({
    email: to,
    otp: "123456",
  });
  console.log("send:", result);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
