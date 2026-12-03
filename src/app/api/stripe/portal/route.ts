import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { env, isStripeConfigured } from "@/lib/env";
import { getStripe } from "@/lib/stripe";

/** Abre el portal de cliente de Stripe (gestionar o cancelar la suscripción). */
export async function POST() {
  const user = await getSessionUser();
  if (!user) return apiError("unauthorized");
  const repo = await getRepo();
  const profile = await repo.getProfile(user.id);
  if (!profile) return apiError("unauthorized");
  const lang = profile.ui_language;

  if (!isStripeConfigured) return apiError("config_missing", lang);
  if (!profile.stripe_customer_id) return apiError("not_found", lang);

  try {
    const session = await getStripe().billingPortal.sessions.create({
      customer: profile.stripe_customer_id,
      return_url: `${env.siteUrl}/compte`,
    });
    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("[stripe/portal]", error);
    return apiError("server_error", lang);
  }
}
