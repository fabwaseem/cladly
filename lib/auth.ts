import { betterAuth } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { emailOTP } from "better-auth/plugins/email-otp";

import {
  runEmailInBackground,
  sendPasswordChangedEmail,
  sendPasswordResetOtpEmail,
  sendVerificationOtpEmail,
  sendWelcomeEmail,
  verifySmtpConnection,
} from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { updateUserLastLoginIp } from "@/lib/services/user-ip";

export const auth = betterAuth({
  appName: "Cladly",
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    autoSignIn: false,
    minPasswordLength: 8,
    revokeSessionsOnPasswordReset: true,
    onPasswordReset: async ({ user }) => {
      runEmailInBackground("password-changed", () =>
        sendPasswordChangedEmail({
          email: user.email,
          name: user.name,
        }),
      );
    },
  },
  emailVerification: {
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    afterEmailVerification: async (user) => {
      runEmailInBackground("welcome", () =>
        sendWelcomeEmail({
          email: user.email,
          name: user.name,
        }),
      );
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  plugins: [
    emailOTP({
      overrideDefaultEmailVerification: true,
      sendVerificationOnSignUp: true,
      otpLength: 6,
      expiresIn: 300,
      allowedAttempts: 5,
      async sendVerificationOTP({ email, otp, type }) {
        console.info("[auth] sendVerificationOTP queued", { email, type });

        if (type === "email-verification") {
          runEmailInBackground("verification-otp", () =>
            sendVerificationOtpEmail({ email, otp }),
          );
          return;
        }

        if (type === "forget-password") {
          runEmailInBackground("password-reset-otp", () =>
            sendPasswordResetOtpEmail({ email, otp }),
          );
        }
      },
    }),
  ],
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          if (!user.emailVerified) return;

          runEmailInBackground("welcome", () =>
            sendWelcomeEmail({
              email: user.email,
              name: user.name,
            }),
          );
        },
      },
    },
    session: {
      create: {
        after: async (session) => {
          if (session.ipAddress) {
            void updateUserLastLoginIp(session.userId, session.ipAddress);
          }
        },
      },
    },
  },
});

export type Session = typeof auth.$Infer.Session;

if (process.env.NODE_ENV === "development") {
  void verifySmtpConnection();
}
