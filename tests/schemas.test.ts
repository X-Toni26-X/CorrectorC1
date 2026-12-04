import { describe, expect, it } from "vitest";
import {
  generateTaskRequestSchema,
  gradeRequestSchema,
  gradingSchema,
  grammarQuestionSchema,
  profileUpdateSchema,
} from "@/lib/schemas";
import { computeEstimatedResult, computeOverallScore, finalizeGrading } from "@/lib/grading";
import { mockGrading } from "@/lib/ai/mock";

const validGrading = {
  criteria: [
    { name: "adequacio", score: 4, max: 5, comment: "Bé" },
    { name: "coherencia", score: 3, max: 5, comment: "Bé" },
    { name: "cohesio", score: 3, max: 5, comment: "Bé" },
    { name: "correccio", score: 2, max: 5, comment: "Millorable" },
    { name: "riquesa", score: 3, max: 5, comment: "Bé" },
  ],
  overall_score: 6,
  estimated_result: "apte",
  errors: [{ fragment: "desde", correction: "des de", explanation: "Castellanisme", type: "barbarisme" }],
  strengths: ["Registre adequat", "Bona estructura"],
  priority_tips: ["a", "b", "c"],
  improved_version: "Benvolguda senyora, ".repeat(10),
};

describe("esquemas de entrada", () => {
  it("valida la petición de generación y la coherencia variedad-certificadora", () => {
    expect(generateTaskRequestSchema.safeParse({ variety: "valencia", certifier: "jqcv", taskType: "informe" }).success).toBe(true);
    expect(generateTaskRequestSchema.safeParse({ variety: "catala_central", certifier: "jqcv", taskType: "informe" }).success).toBe(false);
    expect(generateTaskRequestSchema.safeParse({ variety: "valencia", certifier: "jqcv", taskType: "poema" }).success).toBe(false);
  });

  it("rechaza textos vacíos o demasiado largos", () => {
    expect(gradeRequestSchema.safeParse({ taskId: "abc-123", responseText: "   " }).success).toBe(false);
    expect(gradeRequestSchema.safeParse({ taskId: "abc-123", responseText: "x".repeat(20000) }).success).toBe(false);
    expect(gradeRequestSchema.safeParse({ taskId: "abc 123; drop", responseText: "Hola" }).success).toBe(false);
    expect(gradeRequestSchema.safeParse({ taskId: "abc-123", responseText: "Hola" }).success).toBe(true);
  });

  it("valida la actualización del perfil", () => {
    expect(profileUpdateSchema.safeParse({ variety: "catala_balear", certifier: "govern_illes_balears", ui_language: "es" }).success).toBe(true);
    expect(profileUpdateSchema.safeParse({ variety: "catala_balear", certifier: "jqcv", ui_language: "es" }).success).toBe(false);
  });
});

describe("esquema de corrección", () => {
  it("acepta una corrección válida", () => {
    expect(gradingSchema.safeParse(validGrading).success).toBe(true);
  });

  it("rechaza puntuaciones fuera de rango y criterios duplicados", () => {
    const outOfRange = structuredClone(validGrading);
    outOfRange.criteria[0].score = 7;
    expect(gradingSchema.safeParse(outOfRange).success).toBe(false);

    const duplicated = structuredClone(validGrading);
    duplicated.criteria[1].name = "adequacio";
    expect(gradingSchema.safeParse(duplicated).success).toBe(false);
  });

  it("rechaza tipos de error desconocidos y número incorrecto de consejos", () => {
    const badType = structuredClone(validGrading);
    badType.errors[0].type = "estil";
    expect(gradingSchema.safeParse(badType).success).toBe(false);

    const tips = structuredClone(validGrading);
    tips.priority_tips = ["a"];
    expect(gradingSchema.safeParse(tips).success).toBe(false);
  });
});

describe("finalizeGrading", () => {
  it("recalcula nota y resultado y normaliza puntuaciones", () => {
    const raw = structuredClone(validGrading) as Record<string, unknown> & typeof validGrading;
    raw.criteria[0].score = 4.6; // se redondea a 5
    raw.overall_score = 9.9; // se ignora
    const result = finalizeGrading(raw, { wordCount: 220, wordMin: 200, wordMax: 250 });
    expect(result.criteria[0].score).toBe(5);
    expect(result.overall_score).toBe(computeOverallScore([5, 3, 3, 2, 3], 0));
    expect(result.estimated_result).toBe("apte");
  });

  it("aplica la penalización por extensión", () => {
    const result = finalizeGrading(validGrading, { wordCount: 100, wordMin: 200, wordMax: 250 });
    expect(result.overall_score).toBe(6 - 2);
    expect(result.estimated_result).toBe("no_apte");
  });

  it("falla si faltan criterios", () => {
    const missing = structuredClone(validGrading);
    missing.criteria = missing.criteria.slice(0, 4);
    expect(() => finalizeGrading(missing, { wordCount: 220, wordMin: 200, wordMax: 250 })).toThrow();
  });

  it("los datos de simulación pasan la validación estricta", () => {
    const text = "Bueno, desde fa anys tinc que dir que lo que passa és greu. ".repeat(20);
    const raw = mockGrading({ text, variety: "valencia", taskType: "carta_formal", uiLanguage: "ca", wordCount: 260, wordMin: 200, wordMax: 250 });
    const result = finalizeGrading(raw, { wordCount: 260, wordMin: 200, wordMax: 250 });
    expect(result.criteria).toHaveLength(5);
    expect(result.errors.length).toBeGreaterThan(0);
    for (const e of result.errors) expect(text).toContain(e.fragment);
  });
});

describe("regla de apte", () => {
  it("exige nota >= 5 y ningún criterio por debajo de 2", () => {
    expect(computeEstimatedResult(5, [3, 3, 2, 2, 3])).toBe("apte");
    expect(computeEstimatedResult(7, [5, 5, 5, 1, 5])).toBe("no_apte");
    expect(computeEstimatedResult(4.9, [3, 3, 3, 3, 3])).toBe("no_apte");
  });
});

describe("esquema de preguntas de gramática", () => {
  it("valida opción múltiple y huecos", () => {
    expect(grammarQuestionSchema.safeParse({ question: "Tria la forma correcta", options: ["des de", "desde"], correct_answer: "des de", explanation: "Preposició composta" }).success).toBe(true);
    expect(grammarQuestionSchema.safeParse({ question: "Omple: ___ dilluns", options: [], correct_answer: "des de", explanation: "Preposició composta" }).success).toBe(true);
    expect(grammarQuestionSchema.safeParse({ question: "Tria la forma", options: ["a", "b"], correct_answer: "c", explanation: "Explicació" }).success).toBe(false);
  });
});

describe("waitlistRequestSchema", () => {
  it("acepta el alta sin comentario y normaliza a null", async () => {
    const { waitlistRequestSchema } = await import("@/lib/schemas");
    expect(waitlistRequestSchema.parse({}).comment).toBeNull();
    expect(waitlistRequestSchema.parse({ comment: "   " }).comment).toBeNull();
  });
  it("recorta el comentario y rechaza los demasiado largos", async () => {
    const { waitlistRequestSchema } = await import("@/lib/schemas");
    expect(waitlistRequestSchema.parse({ comment: "  Més temes  " }).comment).toBe("Més temes");
    expect(waitlistRequestSchema.safeParse({ comment: "a".repeat(1001) }).success).toBe(false);
  });
});
