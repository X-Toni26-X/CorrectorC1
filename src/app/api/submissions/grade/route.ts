import { NextResponse } from "next/server";
import { MAX_WORDS_PER_TEXT } from "@/config/exams";
import { gradeText } from "@/lib/ai/service";
import { apiError, readJson, zodIssues } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { detectBarbarisms, summarizeBarbarisms } from "@/lib/barbarisms";
import { getRepo } from "@/lib/db";
import { checkCorrectionAllowance, isPremium, startOfTodayIso } from "@/lib/plans";
import { AI_LIMITS, rateLimit } from "@/lib/rate-limit";
import { gradeRequestSchema } from "@/lib/schemas";
import { countWords, wordRangePenalty } from "@/lib/words";

export const maxDuration = 120;

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return apiError("unauthorized");

  const repo = await getRepo();
  const profile = await repo.getProfile(user.id);
  if (!profile) return apiError("unauthorized");
  const lang = profile.ui_language;

  const limit = rateLimit(`grade:${user.id}`, AI_LIMITS.grade.limit, AI_LIMITS.grade.windowMs);
  if (!limit.ok) return apiError("rate_limited", lang, { retryAfter: limit.retryAfterSeconds });

  const parsed = gradeRequestSchema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("invalid_input", lang, { issues: zodIssues(parsed.error) });
  const { taskId, responseText } = parsed.data;

  // 1. Recuento de palabras (en código, antes de la IA).
  const wordCount = countWords(responseText);
  if (wordCount > MAX_WORDS_PER_TEXT) {
    return apiError("invalid_input", lang, { issues: [{ path: "responseText", message: `Màxim ${MAX_WORDS_PER_TEXT} paraules` }] });
  }

  const task = await repo.getTask(user.id, taskId);
  if (!task) return apiError("not_found", lang);

  // Límites del plan, controlados en el servidor.
  const today = isPremium(profile) ? await repo.countSubmissionsSince(user.id, startOfTodayIso()) : 0;
  const allowance = checkCorrectionAllowance(profile, today);
  if (!allowance.allowed) {
    return apiError(allowance.reason === "daily_limit" ? "daily_limit" : "payment_required", lang);
  }

  // 2. Detección de barbarismos con el diccionario.
  const barbarisms = detectBarbarisms(responseText, task.variety);

  try {
    const feedback = await gradeText({
      variety: task.variety,
      certifier: task.certifier,
      taskType: task.task_type,
      instructions: task.instructions,
      sourceText: task.source_text,
      recipient: task.recipient,
      register: task.register,
      wordMin: task.word_min,
      wordMax: task.word_max,
      wordCount,
      penalty: wordRangePenalty(wordCount, task.word_min, task.word_max),
      barbarisms: summarizeBarbarisms(barbarisms),
      responseText,
      uiLanguage: lang,
    });

    const submission = await repo.createSubmission({
      task_id: task.id,
      user_id: user.id,
      response_text: responseText,
      word_count: wordCount,
      flagged_barbarisms: barbarisms,
      feedback,
      overall_score: feedback.overall_score,
      estimated_result: feedback.estimated_result,
    });

    if (!isPremium(profile)) await repo.incrementFreeCorrections(user.id);

    return NextResponse.json({ id: submission.id });
  } catch (error) {
    console.error("[submissions/grade]", error);
    return apiError("ai_failed", lang);
  }
}
