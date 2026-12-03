import "server-only";
import { randomUUID } from "node:crypto";
import { ZodError } from "zod";
import type { GrammarTopic, TaskType, Variety } from "@/config/exams";
import type { UiLanguage } from "@/i18n";
import { env, isMockAI } from "@/lib/env";
import { finalizeGrading } from "@/lib/grading";
import {
  generatedTaskSchema,
  generatedTaskWireSchema,
  grammarBatchSchema,
  grammarQuestionSchema,
  grammarQuestionWireSchema,
  gradingWireSchema,
  type GeneratedTask,
  type Grading,
  type GrammarQuestionInput,
} from "@/lib/schemas";
import { callStructured, withOneRetry } from "./client";
import { mockGrading, mockGrammarQuestions, mockTask } from "./mock";
import {
  grammarSystemPrompt,
  grammarUserPrompt,
  gradingSystemPrompt,
  gradingUserPrompt,
  taskGenerationSystemPrompt,
  taskGenerationUserPrompt,
  type GradingUserInput,
} from "./prompts";

export async function generateTask(params: { variety: Variety; certifier: string; taskType: TaskType }): Promise<GeneratedTask> {
  if (isMockAI) return generatedTaskSchema.parse(mockTask(params.taskType));

  return withOneRetry(async () => {
    const raw = await callStructured({
      model: env.modelGeneration,
      system: taskGenerationSystemPrompt(params.variety),
      user: taskGenerationUserPrompt({ taskType: params.taskType, certifier: params.certifier, seed: randomUUID().slice(0, 8) }),
      wireSchema: generatedTaskWireSchema,
      maxTokens: 8000,
      effort: "low",
    });
    const task = generatedTaskSchema.parse(raw);
    if (params.taskType === "resum" && !task.source_text) {
      throw new ZodError([
        { code: "custom", path: ["source_text"], message: "Falta el text font", input: null },
      ]);
    }
    return params.taskType === "resum" ? task : { ...task, source_text: null };
  });
}

export async function gradeText(input: GradingUserInput & { taskType: TaskType }): Promise<Grading> {
  const ctx = { wordCount: input.wordCount, wordMin: input.wordMin, wordMax: input.wordMax };

  if (isMockAI) {
    const raw = mockGrading({
      text: input.responseText,
      variety: input.variety,
      taskType: input.taskType,
      uiLanguage: input.uiLanguage,
      wordCount: input.wordCount,
      wordMin: input.wordMin,
      wordMax: input.wordMax,
    });
    return finalizeGrading(raw, ctx);
  }

  return withOneRetry(async () => {
    const raw = await callStructured({
      model: env.modelCorrection,
      system: gradingSystemPrompt(input.variety),
      user: gradingUserPrompt(input),
      wireSchema: gradingWireSchema,
      maxTokens: 16000,
      effort: "medium",
    });
    return finalizeGrading(raw, ctx);
  });
}

export async function generateGrammarQuestions(params: {
  variety: Variety;
  topic: GrammarTopic | null;
  count: number;
  focus?: string[];
  uiLanguage?: UiLanguage;
}): Promise<Array<GrammarQuestionInput & { topic?: GrammarTopic }>> {
  if (isMockAI) return mockGrammarQuestions(params.topic ?? undefined, params.count);

  return withOneRetry(async () => {
    const raw = await callStructured({
      model: env.modelGeneration,
      system: grammarSystemPrompt(params.variety),
      user: grammarUserPrompt({ topic: params.topic, count: params.count, focus: params.focus }),
      wireSchema: grammarQuestionWireSchema,
      maxTokens: 8000,
      effort: "low",
    });
    // Se descartan las preguntas inválidas en lugar de fallar todo el lote.
    const valid = raw.questions.filter((q) => grammarQuestionSchema.safeParse(q).success);
    return grammarBatchSchema.parse({ questions: valid }).questions;
  });
}
