import "server-only";

import { betterAuth } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { admin } from "better-auth/plugins";
import { emailOTP } from "better-auth/plugins/email-otp";

import { accountRestrictionPlugin } from "@/lib/auth/account-restriction-plugin";
import { reactivateDeletedUserPlugin } from "@/lib/auth/reactivate-deleted-user-plugin";
import {
  runEmailInBackground,
  sendSignInOtpEmail,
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
      "/email-otp/send-verification-otp": { window: 60, max: 5 },
      "/sign-in/email-otp": { window: 60, max: 10 },
      "/email-otp/verify-email": { window: 60, max: 10 },
    },
  },
  emailAndPassword: {
    enabled: false,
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
      sendVerificationOnSignUp: false,
      otpLength: 6,
      expiresIn: 300,
      allowedAttempts: 5,
      async sendVerificationOTP({ email, otp, type }) {
        if (type === "sign-in") {
          runEmailInBackground("sign-in-otp", () =>
            sendSignInOtpEmail({ email, otp }),
          );
          return;
        }

        if (type === "email-verification") {
          runEmailInBackground("verification-otp", () =>
            sendVerificationOtpEmail({ email, otp }),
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
