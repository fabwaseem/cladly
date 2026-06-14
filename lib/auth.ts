import "server-only";

import { betterAuth } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { admin } from "better-auth/plugins";
import { emailOTP } from "better-auth/plugins/email-otp";

import { accountRestrictionPlugin } from "@/lib/auth/account-restriction-plugin";
import { reactivateDeletedUserPlugin } from "@/lib/auth/reactivate-deleted-user-plugin";
import {
  runEmailInBackground,
  sendPasswordChangedEmail,
  sendPasswordResetOtpEmail,
  sendVerificationOtpEmail,
  sendWelcomeEmail,
} from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { updateUserLastLoginIp } from "@/lib/services/user-ip";

export const auth = betterAuth({
  appName: "Cladly",
  onAPIError: {
    errorURL: "/account-restricted",
  },
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
    },
  },
  rateLimit: {
    enabled: process.env.NODE_ENV === "production",
    window: 60,
    max: 60,
    customRules: {
      "/sign-up/email": { window: 60, max: 5 },
      "/sign-in/email": { window: 60, max: 10 },
      "/email-otp/send-verification-otp": { window: 60, max: 3 },
      "/email-otp/verify-email": { window: 60, max: 10 },
      "/forget-password/email-otp": { window: 60, max: 3 },
      "/email-otp/reset-password": { window: 60, max: 10 },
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
  user: {
    deleteUser: {
      enabled: false,
    },
  },
  plugins: [
    reactivateDeletedUserPlugin(),
    accountRestrictionPlugin(),
    admin({
      defaultRole: "user",
    }),
    emailOTP({
      overrideDefaultEmailVerification: true,
      sendVerificationOnSignUp: true,
      otpLength: 6,
      expiresIn: 300,
      allowedAttempts: 5,
      async sendVerificationOTP({ email, otp, type }) {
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
