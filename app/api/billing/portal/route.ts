import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { isBillingEnabled } from "@/lib/billing/config";
import {
  createCustomerPortalSession,
  isPaddleConfigured,
} from "@/lib/billing/paddle";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  if (!isBillingEnabled()) {
    return NextResponse.json(
      { error: "Billing is not enabled during beta." },
      { status: 403 },
    );
  }

  if (!isPaddleConfigured()) {
    return NextResponse.json(
      { error: "Paddle is not configured." },
      { status: 503 },
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      paddleCustomerId: true,
      subscriptions: {
        where: { status: { in: ["active", "trialing", "past_due", "paused"] } },
        select: { paddleSubscriptionId: true },
        orderBy: { currentPeriodEnd: "desc" },
        take: 5,
      },
    },
  });

  if (!user?.paddleCustomerId) {
    return NextResponse.json(
      { error: "No billing account found. Upgrade to a paid plan first." },
      { status: 400 },
    );
  }

  const subscriptionIds = user.subscriptions.map((s) => s.paddleSubscriptionId);
  if (subscriptionIds.length === 0) {
    return NextResponse.json(
      { error: "No active subscription found." },
      { status: 400 },
    );
  }

  const portal = await createCustomerPortalSession(
    user.paddleCustomerId,
    subscriptionIds,
  );

  return NextResponse.json({ url: portal.urls.general.overview });
}
