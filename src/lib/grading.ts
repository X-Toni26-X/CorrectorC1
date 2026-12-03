import { CRITERIA, type CriterionName } from "@/config/exams";
import { gradingSchema, gradingWireSchema, type Grading } from "@/lib/schemas";
import { wordRangePenalty } from "@/lib/words";
import type { z } from "zod";

type GradingWire = z.infer<typeof gradingWireSchema>;

/** Nota sobre 10 a partir de los cinco criterios (0–5) menos la penalización por extensión. */
export function computeOverallScore(scores: number[], penalty: number): number {
  const total = scores.reduce((a, b) => a + b, 0);
  const raw = (total / (scores.length * 5)) * 10 - penalty;
  return Math.round(Math.min(10, Math.max(0, raw)) * 10) / 10;
}

/** Apte si la nota es 5 o más y ningún criterio baja de 2. */
export function computeEstimatedResult(overall: number, scores: number[]): "apte" | "no_apte" {
  return overall >= 5 && scores.every((s) => s >= 2) ? "apte" : "no_apte";
}

export interface FinalizeContext {
  wordCount: number;
  wordMin: number;
  wordMax: number;
}

/**
 * Normaliza la salida de la IA (o del modo simulación) y la valida con el
 * esquema estricto. La nota global y el resultado se recalculan en código para
 * que siempre sigan la misma regla, independientemente de lo que diga el modelo.
 * Lanza un ZodError si la salida no es válida.
 */
export function finalizeGrading(raw: unknown, ctx: FinalizeContext): Grading {
  const wire: GradingWire = gradingWireSchema.parse(raw);

  const byName = new Map<CriterionName, GradingWire["criteria"][number]>();
  for (const c of wire.criteria) {
    if (!byName.has(c.name)) byName.set(c.name, c);
  }
  const criteria = CRITERIA.filter((name) => byName.has(name)).map((name) => {
    const c = byName.get(name)!;
    return {
      name,
      score: Math.round(Math.min(5, Math.max(0, c.score))),
      max: 5 as const,
      comment: c.comment,
    };
  });

  const scores = criteria.map((c) => c.score);
  const penalty = wordRangePenalty(ctx.wordCount, ctx.wordMin, ctx.wordMax);
  const overall = computeOverallScore(scores, penalty);

  return gradingSchema.parse({
    criteria,
    overall_score: overall,
    estimated_result: computeEstimatedResult(overall, scores),
    errors: wire.errors.filter((e) => e.fragment.trim().length > 0).slice(0, 80),
    strengths: wire.strengths.slice(0, 3),
    priority_tips: wire.priority_tips.slice(0, 3),
    improved_version: wire.improved_version,
  });
}
