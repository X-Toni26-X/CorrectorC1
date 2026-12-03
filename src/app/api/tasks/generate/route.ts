import { NextResponse } from "next/server";
import { CERTIFIERS, TASK_TYPE_CONFIG } from "@/config/exams";
import { generateTask } from "@/lib/ai/service";
import { apiError, readJson, zodIssues } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { FREE_CORRECTIONS, isPremium } from "@/lib/plans";
import { AI_LIMITS, rateLimit } from "@/lib/rate-limit";
import { generateTaskRequestSchema } from "@/lib/schemas";

export const maxDuration = 60;

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return apiError("unauthorized");

  const repo = await getRepo();
  const profile = await repo.getProfile(user.id);
  if (!profile) return apiError("unauthorized");
  const lang = profile.ui_language;

  const limit = rateLimit(`task:${user.id}`, AI_LIMITS.generateTask.limit, AI_LIMITS.generateTask.windowMs);
  if (!limit.ok) return apiError("rate_limited", lang, { retryAfter: limit.retryAfterSeconds });

  const parsed = generateTaskRequestSchema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("invalid_input", lang, { issues: zodIssues(parsed.error) });
  const { variety, certifier, taskType, timed } = parsed.data;

  // Sin correcciones disponibles no tiene sentido generar más enunciados.
  if (!isPremium(profile) && profile.free_corrections_used >= FREE_CORRECTIONS) {
    return apiError("payment_required", lang);
  }

  try {
    const generated = await generateTask({ variety, certifier, taskType });
    const config = TASK_TYPE_CONFIG[taskType];
    const task = await repo.createTask({
      user_id: user.id,
      variety,
      certifier,
      task_type: taskType,
      instructions: `${generated.title}\n\n${generated.instructions}`,
      source_text: generated.source_text,
      recipient: generated.recipient,
      register: generated.register,
      word_min: config.wordMin,
      word_max: config.wordMax,
      time_limit_minutes: timed ? Math.min(config.timeMinutes, CERTIFIERS[certifier].defaultTimeMinutes) : null,
    });
    return NextResponse.json({ id: task.id });
  } catch (error) {
    console.error("[tasks/generate]", error);
    return apiError("ai_failed", lang);
  }
}
