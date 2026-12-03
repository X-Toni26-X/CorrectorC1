import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { env, isStripeConfigured } from "@/lib/env";
import { isPremium } from "@/lib/plans";
import { getStripe } from "@/lib/stripe";

/** Crea una sesión de Stripe Checkout para la suscripción premium. */
export async function POST() {
  const user = await getSessionUser();
  if (!user) return apiError("unauthorized");
  const repo = await getRepo();
  const profile = await repo.getProfile(user.id);
  if (!profile) return apiError("unauthorized");
  const lang = profile.ui_language;

  if (!isStripeConfigured) return apiError("config_missing", lang);
  if (isPremium(profile)) return NextResponse.json({ url: `${env.siteUrl}/compte` });

  try {
    const stripe = getStripe();
    let customerId = profile.stripe_customer_id;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email ?? undefined,
        metadata: { user_id: user.id },
      });
      customerId = customer.id;
      await repo.updateBilling(user.id, { stripe_customer_id: customerId });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      client_reference_id: user.id,
      line_items: [{ price: env.stripePriceId!, quantity: 1 }],
      allow_promotion_codes: true,
      locale: lang === "es" ? "es" : "auto",
      subscription_data: { metadata: { user_id: user.id } },
      metadata: { user_id: user.id },
      success_url: `${env.siteUrl}/compte?checkout=success`,
      cancel_url: `${env.siteUrl}/preus?checkout=cancelled`,
    });
    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("[stripe/checkout]", error);
    return apiError("server_error", lang);
  }
}
