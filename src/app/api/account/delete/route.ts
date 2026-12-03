import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, readJson } from "@/lib/api";
import { DEMO_SESSION_COOKIE, getSessionUser } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { isStripeConfigured, isSupabaseConfigured } from "@/lib/env";
import { getStripe } from "@/lib/stripe";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const schema = z.object({ confirm: z.literal("ESBORRA") });

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return apiError("unauthorized");
  const repo = await getRepo();
  const profile = await repo.getProfile(user.id);
  const lang = profile?.ui_language ?? "ca";

  if (!schema.safeParse(await readJson(request)).success) return apiError("invalid_input", lang);

  try {
    // Cancela la suscripción activa para que no se siga cobrando.
    if (isStripeConfigured && profile?.stripe_subscription_id) {
      try {
        await getStripe().subscriptions.cancel(profile.stripe_subscription_id);
      } catch (error) {
        console.error("[account/delete] stripe", error);
      }
    }
    await repo.deleteUserData(user.id);
    if (isSupabaseConfigured) {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    }
    const response = NextResponse.json({ ok: true });
    response.cookies.delete(DEMO_SESSION_COOKIE);
    return response;
  } catch (error) {
    console.error("[account/delete]", error);
    return apiError("server_error", lang);
  }
}
