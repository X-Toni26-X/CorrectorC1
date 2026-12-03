import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, readJson } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { isDevPremiumEnabled } from "@/lib/env";

const schema = z.object({ plan: z.enum(["free", "premium"]) });

/** Solo en desarrollo y sin Stripe: cambia el plan del usuario para probar. */
export async function POST(request: Request) {
  if (!isDevPremiumEnabled) return apiError("forbidden");
  const user = await getSessionUser();
  if (!user) return apiError("unauthorized");
  const parsed = schema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("invalid_input");
  const repo = await getRepo();
  await repo.updateBilling(user.id, {
    plan: parsed.data.plan,
    subscription_status: parsed.data.plan === "premium" ? "dev_test" : null,
  });
  return NextResponse.json({ ok: true });
}
