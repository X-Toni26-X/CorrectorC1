import "server-only";

/**
 * Lectura centralizada de variables de entorno del servidor.
 * Ninguna de estas claves se expone al cliente (no llevan el prefijo NEXT_PUBLIC_,
 * salvo la URL y la clave anónima de Supabase, que son públicas por diseño).
 */
function value(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim().length > 0 ? v.trim() : undefined;
}

export const env = {
  supabaseUrl: value("NEXT_PUBLIC_SUPABASE_URL"),
  supabaseAnonKey: value("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
  supabaseServiceRoleKey: value("SUPABASE_SERVICE_ROLE_KEY"),
  anthropicApiKey: value("ANTHROPIC_API_KEY"),
  modelCorrection: value("ANTHROPIC_MODEL_CORRECTION") ?? "claude-sonnet-5-5",
  modelGeneration: value("ANTHROPIC_MODEL_GENERATION") ?? "claude-haiku-5-5",
  stripeSecretKey: value("STRIPE_SECRET_KEY"),
  stripePublishableKey: value("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY"),
  stripeWebhookSecret: value("STRIPE_WEBHOOK_SECRET"),
  stripePriceId: value("STRIPE_PRICE_ID"),
  siteUrl: (value("NEXT_PUBLIC_SITE_URL") ?? "http://localhost:3000").replace(/\/$/, ""),
  adminEmails: (value("ADMIN_EMAILS") ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
  isProduction: process.env.NODE_ENV === "production",
};

export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey && env.supabaseServiceRoleKey);

export const isMockAI = value("MOCK_AI") === "true" || !env.anthropicApiKey;

/**
 * Modo local (demostración): sin Supabase, los datos se guardan en un archivo
 * JSON y hay un usuario de demostración. Se permite en desarrollo y, en
 * producción, cuando la IA está simulada (sin coste: sirve de vista previa en
 * Vercel sin configurar nada) o con ALLOW_LOCAL_MODE=true.
 */
export const isLocalMode = !isSupabaseConfigured;
export const isLocalModeAllowed =
  isLocalMode && (!env.isProduction || isMockAI || value("ALLOW_LOCAL_MODE") === "true");

/** Google solo se muestra si el proveedor está activado en Supabase. */
export const isGoogleAuthEnabled = value("GOOGLE_AUTH_ENABLED") === "true";

/**
 * Modo de cobro:
 * - "waitlist" (por defecto): no se cobra; el plan premium muestra una lista de espera.
 * - "stripe": cobros con Stripe (requiere las claves de Stripe).
 */
export const billingMode: "waitlist" | "stripe" = value("BILLING_MODE") === "stripe" ? "stripe" : "waitlist";
export const isWaitlistMode = billingMode === "waitlist";

/** Stripe solo se usa en modo "stripe" y con las claves configuradas. */
export const isStripeConfigured = billingMode === "stripe" && Boolean(env.stripeSecretKey && env.stripePriceId);

/** El botón de "pasar a premium" de prueba: sin Stripe, en desarrollo o en el modo demostración. */
export const isDevPremiumEnabled = !isStripeConfigured && (!env.isProduction || isLocalModeAllowed);

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return env.adminEmails.includes(email.toLowerCase());
}
