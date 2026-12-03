import type { Profile } from "@/lib/db/types";

/** Límites de los planes (controlados en el servidor). */
export const FREE_CORRECTIONS = 3;
export const FREE_GRAMMAR_QUESTIONS = 30;
export const PREMIUM_DAILY_CORRECTIONS = 30;
export const PREMIUM_PRICE_LABEL = "9,99 €";

/** Estados de suscripción de Stripe que dan acceso premium. */
const ACTIVE_STATUSES = new Set(["active", "trialing", "past_due"]);

export function isPremium(profile: Pick<Profile, "plan">): boolean {
  return profile.plan === "premium";
}

export function planFromSubscriptionStatus(status: string | null | undefined): "free" | "premium" {
  return status && ACTIVE_STATUSES.has(status) ? "premium" : "free";
}

export function startOfTodayIso(now = new Date()): string {
  const d = new Date(now);
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

export type CorrectionAllowance =
  | { allowed: true }
  | { allowed: false; reason: "free_exhausted" | "daily_limit" };

export function checkCorrectionAllowance(profile: Profile, correctionsToday: number): CorrectionAllowance {
  if (isPremium(profile)) {
    return correctionsToday < PREMIUM_DAILY_CORRECTIONS ? { allowed: true } : { allowed: false, reason: "daily_limit" };
  }
  return profile.free_corrections_used < FREE_CORRECTIONS ? { allowed: true } : { allowed: false, reason: "free_exhausted" };
}
