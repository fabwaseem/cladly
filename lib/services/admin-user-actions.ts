import "server-only";

import { APIError } from "better-auth/api";

import { auth, callAdminApi } from "@/lib/admin/auth-api";
import { assertAdminCanModifyUser } from "@/lib/admin/admin-access";
import type { AdminBulkAction, AdminUserAction } from "@/lib/admin/user-types";
import { runEmailInBackground } from "@/lib/email";
import { getEmailTransporter } from "@/lib/email/client";
import { prisma } from "@/lib/prisma";
import { adjustAdminAiCredits } from "@/lib/billing/ai-credits";
import { transferUserProfiles } from "@/lib/services/admin-users";
import {
  banUserRecord,
  softDeleteUser,
  unbanUserRecord,
} from "@/lib/services/user-lifecycle";

type ActionPayload = {
  banReason?: string;
  banExpiresIn?: number;
  newPassword?: string;
  targetUserId?: string;
  emailSubject?: string;
  emailBody?: string;
  creditDelta?: number;
};

export async function executeAdminUserAction(
  request: Request,
  adminUserId: string,
  userId: string,
  action: AdminUserAction,
  payload: ActionPayload = {},
) {
  if (userId === adminUserId && (action === "ban" || action === "delete" || action === "suspend")) {
    throw new Error("You cannot perform this action on your own account.");
  }

  await assertAdminCanModifyUser(userId, action);

  switch (action) {
    case "ban":
      await banUserRecord(userId, {
        banReason: payload.banReason ?? "Banned by admin",
      });
      return { ok: true };

    case "suspend": {
      if (!payload.banExpiresIn || payload.banExpiresIn < 60 * 60) {
        throw new Error("Suspension duration must be at least 1 hour.");
      }
      await banUserRecord(userId, {
        banReason: payload.banReason ?? "Account suspended",
        banExpiresIn: payload.banExpiresIn,
      });
      return { ok: true };
    }

    case "unban":
      await unbanUserRecord(userId);
      return { ok: true };

    case "verify":
      return prisma.user.update({
        where: { id: userId },
        data: { emailVerified: true },
        select: { id: true, emailVerified: true },
      });

    case "reset_password": {
      if (!payload.newPassword || payload.newPassword.length < 8) {
        throw new Error("Password must be at least 8 characters.");
      }
      const newPassword = payload.newPassword;
      return callAdminApi(request, (headers) =>
        auth.api.setUserPassword({
          headers,
          body: { userId, newPassword },
        }),
      );
    }

    case "delete":
      await softDeleteUser(userId);
      return { ok: true };

    case "revoke_sessions":
      return callAdminApi(request, (headers) =>
        auth.api.revokeUserSessions({ headers, body: { userId } }),
      );

    case "transfer": {
      if (!payload.targetUserId) {
        throw new Error("Target user is required.");
      }
      return executeTransferOwnership(userId, payload.targetUserId, adminUserId);
    }

    case "adjust_ai_credits": {
      if (
        payload.creditDelta === undefined ||
        !Number.isFinite(payload.creditDelta) ||
        payload.creditDelta === 0
      ) {
        throw new Error("Credit amount must be a non-zero number.");
      }
      if (!Number.isInteger(payload.creditDelta)) {
        throw new Error("Credit amount must be a whole number.");
      }
      return adjustAdminAiCredits(userId, payload.creditDelta);
    }

    default:
      throw new Error("Unknown action.");
  }
}

export async function executeAdminBulkAction(
  request: Request,
  adminUserId: string,
  userIds: string[],
  action: AdminBulkAction,
  payload: ActionPayload = {},
) {
  const targets = userIds.filter((id) => id !== adminUserId || action === "email");
  const results: { userId: string; ok: boolean; error?: string }[] = [];

  for (const userId of targets) {
    try {
      if (action === "email") {
        await sendBulkEmailToUser(userId, payload.emailSubject, payload.emailBody);
        results.push({ userId, ok: true });
        continue;
      }

      const mapped: AdminUserAction =
        action === "delete" ? "delete" : action === "ban" ? "ban" : "verify";

      await executeAdminUserAction(request, adminUserId, userId, mapped, payload);
      results.push({ userId, ok: true });
    } catch (error) {
      const message =
        error instanceof APIError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Action failed";
      results.push({ userId, ok: false, error: message });
    }
  }

  return {
    success: results.filter((r) => r.ok).length,
    failed: results.filter((r) => !r.ok).length,
    results,
  };
}

async function sendBulkEmailToUser(
  userId: string,
  subject?: string,
  body?: string,
) {
  if (!subject?.trim() || !body?.trim()) {
    throw new Error("Subject and body are required.");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, name: true, status: true },
  });

  if (!user || user.status === "deleted") throw new Error("User not found.");

  runEmailInBackground(`admin-bulk-${userId}`, async () => {
    const transporter = getEmailTransporter();
    if (!transporter) throw new Error("Email is not configured.");

    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: user.email,
      subject: subject.trim(),
      text: body.trim(),
      html: `<p>${body.trim().replace(/\n/g, "<br/>")}</p>`,
    });
  });
}

export async function executeTransferOwnership(
  fromUserId: string,
  toUserId: string,
  adminUserId: string,
) {
  if (fromUserId === adminUserId) {
    throw new Error("Transfer your own pages from the profile settings instead.");
  }

  return transferUserProfiles(fromUserId, toUserId);
}
