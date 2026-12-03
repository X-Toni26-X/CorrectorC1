import type { CriterionName, ErrorType } from "@/config/exams";
import type { SubmissionRow } from "@/lib/db/types";

export interface RecurringError {
  key: string;
  type: ErrorType;
  fragment: string;
  correction: string;
  explanation: string;
  count: number;
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/[.,;:!?¡¿«»"()]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Agrega los errores de todas las correcciones por tipo y forma; devuelve los más repetidos. */
export function aggregateRecurringErrors(submissions: Pick<SubmissionRow, "feedback">[], limit = 10): RecurringError[] {
  const map = new Map<string, RecurringError>();
  for (const s of submissions) {
    for (const e of s.feedback?.errors ?? []) {
      const form = normalize(e.fragment);
      if (!form) continue;
      const key = `${e.type}:${form}`;
      const current = map.get(key);
      if (current) current.count += 1;
      else map.set(key, { key, type: e.type, fragment: e.fragment, correction: e.correction, explanation: e.explanation, count: 1 });
    }
  }
  return [...map.values()]
    .sort((a, b) => b.count - a.count || a.fragment.localeCompare(b.fragment))
    .slice(0, limit);
}

export interface EvolutionPoint {
  submissionId: string;
  date: string;
  overall: number;
  scores: Record<CriterionName, number>;
}

/** Puntuaciones por criterio en orden cronológico. */
export function buildEvolution(submissions: Pick<SubmissionRow, "id" | "created_at" | "overall_score" | "feedback">[]): EvolutionPoint[] {
  return [...submissions]
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((s) => {
      const scores = {} as Record<CriterionName, number>;
      for (const c of s.feedback.criteria) scores[c.name] = c.score;
      return { submissionId: s.id, date: s.created_at, overall: s.overall_score, scores };
    });
}
