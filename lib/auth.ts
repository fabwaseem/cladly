import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { emailOTP } from "better-auth/plugins/email-otp";

import {
  sendPasswordChangedEmail,
  sendPasswordResetOtpEmail,
  sendVerificationOtpEmail,
  sendWelcomeEmail,
} from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { updateUserLastLoginIp } from "@/lib/services/user-ip";

export const auth = betterAuth({
  appName: "Cladly",
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    autoSignIn: false,
    minPasswordLength: 8,
    revokeSessionsOnPasswordReset: true,
    onPasswordReset: async ({ user }) => {
      void sendPasswordChangedEmail({
        email: user.email,
        name: user.name,
      });
    },
  },
  emailVerification: {
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    afterEmailVerification: async (user) => {
      void sendWelcomeEmail({
        email: user.email,
        name: user.name,
      });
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
        if (type === "email-verification") {
          void sendVerificationOtpEmail({ email, otp });
          return;
        }

        if (type === "forget-password") {
          void sendPasswordResetOtpEmail({ email, otp });
        }
      },
    }),
  ],
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          if (user.emailVerified) {
            void sendWelcomeEmail({
              email: user.email,
              name: user.name,
            });
          }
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
