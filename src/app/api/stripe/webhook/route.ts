import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getAdminRepo } from "@/lib/db";
import { env, isStripeConfigured } from "@/lib/env";
import { planFromSubscriptionStatus } from "@/lib/plans";
import { getStripe } from "@/lib/stripe";

/**
 * Webhook de Stripe. Verifica la firma y actualiza el plan con:
 * checkout.session.completed, customer.subscription.updated y customer.subscription.deleted.
 */
export async function POST(request: Request) {
  if (!isStripeConfigured || !env.stripeWebhookSecret) {
    return NextResponse.json({ error: "Stripe no configurat" }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Falta la signatura" }, { status: 400 });

  const stripe = getStripe();
  const payload = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, env.stripeWebhookSecret);
  } catch (error) {
    console.error("[stripe/webhook] signatura no vàlida", error);
    return NextResponse.json({ error: "Signatura no vàlida" }, { status: 400 });
  }

  const repo = getAdminRepo();

  async function resolveUserId(customerId: string | null, metadataUserId?: string | null): Promise<string | null> {
    if (metadataUserId) return metadataUserId;
    if (!customerId) return null;
    const profile = await repo.findProfileByStripeCustomer(customerId);
    return profile?.id ?? null;
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        if (session.mode !== "subscription") break;
        const customerId = typeof session.customer === "string" ? session.customer : session.customer?.id ?? null;
        const subscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id ?? null;
        const userId = await resolveUserId(customerId, session.client_reference_id ?? session.metadata?.user_id);
        if (!userId || !subscriptionId) break;
        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        await repo.updateBilling(userId, {
          stripe_customer_id: customerId,
          stripe_subscription_id: subscription.id,
          subscription_status: subscription.status,
          plan: planFromSubscriptionStatus(subscription.status),
        });
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const subscription = event.data.object;
        const customerId = typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id;
        const userId = await resolveUserId(customerId, subscription.metadata?.user_id);
        if (!userId) break;
        const status = event.type === "customer.subscription.deleted" ? "canceled" : subscription.status;
        await repo.updateBilling(userId, {
          stripe_customer_id: customerId,
          stripe_subscription_id: subscription.id,
          subscription_status: status,
          plan: planFromSubscriptionStatus(status),
        });
        break;
      }
      default:
        break;
    }
  } catch (error) {
    console.error("[stripe/webhook] error processant", event.type, error);
    // 500 para que Stripe reintente la entrega.
    return NextResponse.json({ error: "Error intern" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
