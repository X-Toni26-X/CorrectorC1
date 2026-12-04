import { z } from "zod";
import {
  CERTIFIERS,
  CRITERIA,
  ERROR_TYPES,
  GRAMMAR_TOPICS,
  MAX_WORDS_PER_TEXT,
  TASK_TYPES,
  VARIETIES,
  isCertifierValidForVariety,
} from "@/config/exams";

export const varietySchema = z.enum(VARIETIES);
export const taskTypeSchema = z.enum(TASK_TYPES);
export const criterionNameSchema = z.enum(CRITERIA);
export const errorTypeSchema = z.enum(ERROR_TYPES);
export const grammarTopicSchema = z.enum(GRAMMAR_TOPICS);
export const uiLanguageSchema = z.enum(["ca", "es"]);
export const certifierSchema = z.string().refine((c) => c in CERTIFIERS, "Certificadora desconeguda");

const idSchema = z.string().min(1).max(64).regex(/^[A-Za-z0-9-]+$/, "Identificador no vàlid");

// ---------------------------------------------------------------------------
// Entradas de la API
// ---------------------------------------------------------------------------

export const generateTaskRequestSchema = z
  .object({
    variety: varietySchema,
    certifier: certifierSchema,
    taskType: taskTypeSchema,
    timed: z.boolean().optional().default(false),
  })
  .refine((v) => isCertifierValidForVariety(v.certifier, v.variety), {
    message: "La certificadora no correspon a la varietat",
    path: ["certifier"],
  });
export type GenerateTaskRequest = z.infer<typeof generateTaskRequestSchema>;

/** Límite aproximado en caracteres: 1.200 palabras × ~12 caracteres. */
export const MAX_RESPONSE_CHARS = MAX_WORDS_PER_TEXT * 12;

export const gradeRequestSchema = z.object({
  taskId: idSchema,
  responseText: z.string().trim().min(1, "El text és buit").max(MAX_RESPONSE_CHARS, "El text és massa llarg"),
});
export type GradeRequest = z.infer<typeof gradeRequestSchema>;

/** Alta en la lista de espera de premium (comentario opcional). */
export const waitlistRequestSchema = z.object({
  comment: z.string().trim().max(1000).optional().transform((v) => (v ? v : null)),
});

export const profileUpdateSchema = z
  .object({
    variety: varietySchema,
    certifier: certifierSchema,
    ui_language: uiLanguageSchema,
  })
  .refine((v) => isCertifierValidForVariety(v.certifier, v.variety), {
    message: "La certificadora no correspon a la varietat",
    path: ["certifier"],
  });
export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;

export const grammarTestRequestSchema = z.object({
  mode: z.enum(["topic", "review", "recurring"]),
  topic: grammarTopicSchema.optional(),
  /** Para el modo "recurring": formas erróneas frecuentes del usuario. */
  focus: z.array(z.string().max(120)).max(10).optional(),
  count: z.number().int().min(1).max(15).optional().default(10),
});
export type GrammarTestRequest = z.infer<typeof grammarTestRequestSchema>;

export const grammarAnswerRequestSchema = z.object({
  answers: z
    .array(z.object({ questionId: idSchema, answer: z.string().max(200) }))
    .min(1)
    .max(30),
});
export type GrammarAnswerRequest = z.infer<typeof grammarAnswerRequestSchema>;

export const adminQuestionUpdateSchema = z.object({
  id: idSchema,
  question: z.string().trim().min(5).max(1000),
  options: z.array(z.string().trim().min(1).max(200)).max(6),
  correct_answer: z.string().trim().min(1).max(200),
  explanation: z.string().trim().min(5).max(2000),
  status: z.enum(["pending", "approved"]),
});
export type AdminQuestionUpdate = z.infer<typeof adminQuestionUpdateSchema>;

// ---------------------------------------------------------------------------
// Salidas de la IA
//
// Hay dos versiones de cada esquema:
//  - "wire": sin restricciones numéricas ni de longitud, para enviarlo como
//    formato de salida estructurada a la API.
//  - estricto: valida rangos, longitudes y coherencia antes de guardar nada.
// ---------------------------------------------------------------------------

export const generatedTaskWireSchema = z.object({
  title: z.string(),
  instructions: z.string(),
  recipient: z.string(),
  register: z.string(),
  source_text: z.string().nullable(),
});

export const generatedTaskSchema = z.object({
  title: z.string().trim().min(3).max(200),
  instructions: z.string().trim().min(40).max(3000),
  recipient: z.string().trim().min(2).max(200),
  register: z.string().trim().min(2).max(60),
  source_text: z.string().trim().max(6000).nullable(),
});
export type GeneratedTask = z.infer<typeof generatedTaskSchema>;

const criterionWire = z.object({
  name: criterionNameSchema,
  score: z.number(),
  max: z.number(),
  comment: z.string(),
});

const errorWire = z.object({
  fragment: z.string(),
  correction: z.string(),
  explanation: z.string(),
  type: errorTypeSchema,
});

export const gradingWireSchema = z.object({
  criteria: z.array(criterionWire),
  overall_score: z.number(),
  estimated_result: z.enum(["apte", "no_apte"]),
  errors: z.array(errorWire),
  strengths: z.array(z.string()),
  priority_tips: z.array(z.string()),
  improved_version: z.string(),
});

export const criterionSchema = z.object({
  name: criterionNameSchema,
  score: z.number().int().min(0).max(5),
  max: z.literal(5),
  comment: z.string().trim().min(1).max(1500),
});
export type Criterion = z.infer<typeof criterionSchema>;

export const gradingErrorSchema = z.object({
  fragment: z.string().trim().min(1).max(300),
  correction: z.string().trim().max(300),
  explanation: z.string().trim().min(1).max(800),
  type: errorTypeSchema,
});
export type GradingError = z.infer<typeof gradingErrorSchema>;

export const gradingSchema = z
  .object({
    criteria: z.array(criterionSchema).length(5),
    overall_score: z.number().min(0).max(10),
    estimated_result: z.enum(["apte", "no_apte"]),
    errors: z.array(gradingErrorSchema).max(80),
    strengths: z.array(z.string().trim().min(1).max(500)).min(2).max(3),
    priority_tips: z.array(z.string().trim().min(1).max(600)).length(3),
    improved_version: z.string().trim().min(50).max(12000),
  })
  .refine((g) => new Set(g.criteria.map((c) => c.name)).size === 5, {
    message: "Cal exactament un resultat per a cada criteri",
    path: ["criteria"],
  });
export type Grading = z.infer<typeof gradingSchema>;

export const grammarQuestionWireSchema = z.object({
  questions: z.array(
    z.object({
      question: z.string(),
      options: z.array(z.string()),
      correct_answer: z.string(),
      explanation: z.string(),
    }),
  ),
});

export const grammarQuestionSchema = z
  .object({
    question: z.string().trim().min(5).max(1000),
    /** Vacío = pregunta de rellenar el hueco con respuesta libre. */
    options: z.array(z.string().trim().min(1).max(200)).max(6),
    correct_answer: z.string().trim().min(1).max(200),
    explanation: z.string().trim().min(5).max(2000),
  })
  .refine((q) => q.options.length === 0 || q.options.length >= 2, {
    message: "Una pregunta d'opció múltiple necessita almenys dues opcions",
  })
  .refine((q) => q.options.length === 0 || q.options.includes(q.correct_answer), {
    message: "La resposta correcta ha de ser una de les opcions",
  });
export type GrammarQuestionInput = z.infer<typeof grammarQuestionSchema>;

export const grammarBatchSchema = z.object({
  questions: z.array(grammarQuestionSchema).min(1).max(30),
});

// ---------------------------------------------------------------------------
// Barbarismos detectados en código (se guardan en submissions.flagged_barbarisms)
// ---------------------------------------------------------------------------

export const barbarismMatchSchema = z.object({
  entryId: z.string(),
  match: z.string(),
  start: z.number().int().min(0),
  end: z.number().int().min(0),
  suggestion: z.string(),
  note: z.string().optional(),
});
export const barbarismMatchListSchema = z.array(barbarismMatchSchema);
