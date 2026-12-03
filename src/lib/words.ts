/**
 * Recuento de palabras.
 *
 * Criterio: una palabra es cualquier secuencia separada por espacios que contenga
 * al menos una letra o un dígito. Las formas apostrofadas (l'home, d'acord) y las
 * unidas con guion (dóna-li, porta-ho) cuentan como una sola palabra; la puntuación
 * suelta (—, «, », ...) no cuenta.
 */
const HAS_ALNUM = /[\p{L}\p{N}]/u;

export function countWords(text: string): number {
  if (!text) return 0;
  const tokens = text.trim().split(/\s+/u);
  let count = 0;
  for (const token of tokens) {
    if (HAS_ALNUM.test(token)) count += 1;
  }
  return count;
}

export interface WordRangeStatus {
  count: number;
  min: number;
  max: number;
  status: "under" | "ok" | "over";
  /** Porcentaje de desviación respecto al límite más cercano (0 si está dentro). */
  deviationPct: number;
}

export function wordRangeStatus(count: number, min: number, max: number): WordRangeStatus {
  if (count < min) {
    return { count, min, max, status: "under", deviationPct: Math.round(((min - count) / min) * 100) };
  }
  if (count > max) {
    return { count, min, max, status: "over", deviationPct: Math.round(((count - max) / max) * 100) };
  }
  return { count, min, max, status: "ok", deviationPct: 0 };
}

/**
 * Penalización proporcional (en puntos sobre 10) por salirse del rango.
 * Hasta un 10 % de desviación: 0,5 puntos; hasta un 25 %: 1 punto;
 * hasta un 50 %: 2 puntos; más: 3 puntos.
 * TODO: verificar amb la guia oficial de cada certificadora.
 */
export function wordRangePenalty(count: number, min: number, max: number): number {
  const { deviationPct, status } = wordRangeStatus(count, min, max);
  if (status === "ok") return 0;
  if (deviationPct <= 10) return 0.5;
  if (deviationPct <= 25) return 1;
  if (deviationPct <= 50) return 2;
  return 3;
}
