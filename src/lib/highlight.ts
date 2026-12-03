import type { ErrorType } from "@/config/exams";

export interface HighlightError {
  fragment: string;
  correction: string;
  explanation: string;
  type: ErrorType;
}

export interface HighlightAuto {
  start: number;
  end: number;
  suggestion: string;
}

export type Segment =
  | { kind: "text"; text: string }
  | { kind: "error"; text: string; error: HighlightError; index: number }
  | { kind: "auto"; text: string; suggestion: string };

/**
 * Divide el texto en segmentos para resaltar los errores en línea.
 * Busca cada fragmento a partir de la posición del anterior (los errores vienen
 * en orden de aparición); si no lo encuentra, lo busca desde el principio.
 * Los barbarismos detectados en código se resaltan si no se solapan con un error de la IA.
 */
export function buildSegments(text: string, errors: HighlightError[], auto: HighlightAuto[] = []): Segment[] {
  type Range = { start: number; end: number } & ({ kind: "error"; error: HighlightError; index: number } | { kind: "auto"; suggestion: string });
  const ranges: Range[] = [];
  const overlaps = (start: number, end: number) => ranges.some((r) => start < r.end && end > r.start);
  const lower = text.toLowerCase();

  let cursor = 0;
  errors.forEach((error, index) => {
    const needle = error.fragment.trim().toLowerCase();
    if (!needle) return;
    let pos = lower.indexOf(needle, cursor);
    while (pos !== -1 && overlaps(pos, pos + needle.length)) pos = lower.indexOf(needle, pos + 1);
    if (pos === -1) {
      pos = lower.indexOf(needle);
      while (pos !== -1 && overlaps(pos, pos + needle.length)) pos = lower.indexOf(needle, pos + 1);
    }
    if (pos === -1) return;
    ranges.push({ kind: "error", start: pos, end: pos + needle.length, error, index });
    cursor = pos + needle.length;
  });

  for (const a of auto) {
    if (a.start < 0 || a.end > text.length || a.start >= a.end) continue;
    if (!overlaps(a.start, a.end)) ranges.push({ kind: "auto", start: a.start, end: a.end, suggestion: a.suggestion });
  }

  ranges.sort((a, b) => a.start - b.start);
  const segments: Segment[] = [];
  let pos = 0;
  for (const r of ranges) {
    if (r.start > pos) segments.push({ kind: "text", text: text.slice(pos, r.start) });
    const slice = text.slice(r.start, r.end);
    segments.push(r.kind === "error" ? { kind: "error", text: slice, error: r.error, index: r.index } : { kind: "auto", text: slice, suggestion: r.suggestion });
    pos = r.end;
  }
  if (pos < text.length) segments.push({ kind: "text", text: text.slice(pos) });
  return segments;
}
