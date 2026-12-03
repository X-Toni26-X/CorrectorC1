import "server-only";

/**
 * Límite de peticiones en memoria (ventana deslizante) por usuario y ruta.
 * En Vercel cada instancia tiene su propia memoria, así que es una protección
 * básica contra ráfagas; los límites de plan (diario/gratuito) se controlan en BD.
 */
const buckets = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false, retryAfterSeconds: Math.ceil((windowMs - (now - hits[0])) / 1000) };
  }
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 10_000) {
    for (const [k, v] of buckets) if (v.every((t) => now - t >= windowMs)) buckets.delete(k);
  }
  return { ok: true, retryAfterSeconds: 0 };
}

export const AI_LIMITS = {
  grade: { limit: 5, windowMs: 60_000 },
  generateTask: { limit: 10, windowMs: 60_000 },
  grammar: { limit: 10, windowMs: 60_000 },
} as const;
