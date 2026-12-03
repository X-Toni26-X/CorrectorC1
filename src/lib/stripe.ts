import "server-only";
import Stripe from "stripe";
import { env } from "@/lib/env";

let stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!env.stripeSecretKey) throw new Error("Stripe no està configurat");
  if (!stripe) stripe = new Stripe(env.stripeSecretKey);
  return stripe;
}
