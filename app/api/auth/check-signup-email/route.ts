import { NextResponse } from "next/server";
import { z } from "zod";

import { checkSignUpEmail } from "@/lib/auth/check-signup-email";

const bodySchema = z.object({
  email: z.email(),
});

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { available: false, reason: "email" as const },
      { status: 400 },
    );
  }

  const result = await checkSignUpEmail(parsed.data.email);
  return NextResponse.json(result);
}
