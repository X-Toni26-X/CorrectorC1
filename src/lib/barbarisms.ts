import type { Variety } from "@/config/exams";
import { BARBARISMES, type BarbarismEntry } from "@/data/barbarismes";

export interface BarbarismMatch {
  entryId: string;
  /** Texto exacto encontrado en la redacción (respeta mayúsculas originales). */
  match: string;
  start: number;
  end: number;
  suggestion: string;
  note?: string;
}

// Caracteres que forman parte de una palabra: letras, dígitos, punto volado,
// guion y apóstrofo (para no partir "fer-lo", "l'home", "col·legi").
const WORD_CHAR = /[\p{L}\p{N}·'’\-]/u;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeApostrophes(text: string): string {
  return text.replace(/’/g, "'");
}

interface CompiledForm {
  entry: BarbarismEntry;
  regex: RegExp;
  length: number;
}

let compiledCache: CompiledForm[] | null = null;

function compiled(): CompiledForm[] {
  if (compiledCache) return compiledCache;
  const list: CompiledForm[] = [];
  for (const entry of BARBARISMES) {
    for (const form of entry.forms) {
      const pattern = escapeRegExp(form.toLowerCase()).replace(/\s+/g, "\\s+");
      list.push({ entry, regex: new RegExp(pattern, "giu"), length: form.length });
    }
  }
  // Primero las formas más largas, para que "hasta luego" gane a "hasta".
  list.sort((a, b) => b.length - a.length);
  compiledCache = list;
  return list;
}

function suggestionFor(entry: BarbarismEntry, variety: Variety): string {
  return entry.byVariety?.[variety] ?? entry.correct;
}

/**
 * Detecta barbarismos del diccionario en el texto. Devuelve coincidencias
 * sin solapamientos, ordenadas por posición.
 */
export function detectBarbarisms(text: string, variety: Variety): BarbarismMatch[] {
  if (!text) return [];
  const normalized = normalizeApostrophes(text);
  const lower = normalized.toLowerCase();
  const taken: Array<[number, number]> = [];
  const matches: BarbarismMatch[] = [];

  const overlaps = (start: number, end: number) =>
    taken.some(([s, e]) => start < e && end > s);

  for (const { entry, regex } of compiled()) {
    if (entry.onlyVarieties && !entry.onlyVarieties.includes(variety)) continue;
    regex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(lower)) !== null) {
      const start = m.index;
      const end = start + m[0].length;
      const before = start > 0 ? lower[start - 1] : "";
      const after = end < lower.length ? lower[end] : "";
      const boundaryOk = (!before || !WORD_CHAR.test(before)) && (!after || !WORD_CHAR.test(after));
      if (boundaryOk && !overlaps(start, end)) {
        taken.push([start, end]);
        matches.push({
          entryId: entry.id,
          match: text.slice(start, end),
          start,
          end,
          suggestion: suggestionFor(entry, variety),
          note: entry.note,
        });
      }
      if (m[0].length === 0) regex.lastIndex += 1;
    }
  }

  return matches.sort((a, b) => a.start - b.start);
}

/** Agrupa coincidencias por entrada para pasarlas de forma compacta a la IA. */
export function summarizeBarbarisms(matches: BarbarismMatch[]): Array<{ form: string; suggestion: string; count: number }> {
  const map = new Map<string, { form: string; suggestion: string; count: number }>();
  for (const m of matches) {
    const key = m.match.toLowerCase();
    const current = map.get(key);
    if (current) current.count += 1;
    else map.set(key, { form: m.match, suggestion: m.suggestion, count: 1 });
  }
  return [...map.values()];
}
