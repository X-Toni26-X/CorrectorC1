import type { Profile } from "@/lib/db/types";

function envInt(name: string, fallback: number, min: number, max: number): number {
  const n = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(n) && n >= min && n <= max ? n : fallback;
}

/**
 * Límites de los planes (controlados en el servidor). Los gratuitos se pueden
 * ajustar desde las variables de entorno, por ejemplo para una beta más generosa.
 */
export const FREE_CORRECTIONS = envInt("FREE_CORRECTIONS", 3, 0, 1000);
export const FREE_GRAMMAR_QUESTIONS = envInt("FREE_GRAMMAR_QUESTIONS", 30, 0, 10000);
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
