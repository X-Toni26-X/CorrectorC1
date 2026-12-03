import { NextResponse } from "next/server";
import { generateGrammarQuestions } from "@/lib/ai/service";
import { apiError, readJson, zodIssues } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import type { GrammarQuestionRow } from "@/lib/db/types";
import { toPublicQuestion } from "@/lib/grammar";
import { FREE_GRAMMAR_QUESTIONS, isPremium } from "@/lib/plans";
import { AI_LIMITS, rateLimit } from "@/lib/rate-limit";
import { aggregateRecurringErrors } from "@/lib/recurring";
import { grammarTestRequestSchema } from "@/lib/schemas";

export const maxDuration = 60;

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return apiError("unauthorized");
  const repo = await getRepo();
  const profile = await repo.getProfile(user.id);
  if (!profile) return apiError("unauthorized");
  const lang = profile.ui_language;

  const limit = rateLimit(`grammar:${user.id}`, AI_LIMITS.grammar.limit, AI_LIMITS.grammar.windowMs);
  if (!limit.ok) return apiError("rate_limited", lang, { retryAfter: limit.retryAfterSeconds });

  const parsed = grammarTestRequestSchema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("invalid_input", lang, { issues: zodIssues(parsed.error) });
  const { mode, topic } = parsed.data;
  let count = parsed.data.count;

  let remaining: number | null = null;
  if (!isPremium(profile)) {
    remaining = Math.max(0, FREE_GRAMMAR_QUESTIONS - (await repo.countGrammarAnswers(user.id)));
    if (remaining === 0) return apiError("payment_required", lang);
    count = Math.min(count, remaining);
  }

  try {
    let questions: GrammarQuestionRow[] = [];

    if (mode === "review") {
      const ids = await repo.listWrongQuestionIds(user.id, count);
      questions = await repo.getQuestionsByIds(ids);
    } else if (mode === "recurring") {
      // Los errores se calculan en el servidor a partir del historial (no se confía en el cliente).
      const submissions = await repo.listSubmissions(user.id, 50);
      const focus = aggregateRecurringErrors(submissions, 10).map(
        (e) => `${e.fragment} → ${e.correction} (${e.type})`,
      );
      const generated = await generateGrammarQuestions({ variety: profile.variety, topic: null, count, focus });
      questions = await repo.insertQuestions(
        generated.map(({ topic: qTopic, ...q }) => ({ ...q, variety: profile.variety, topic: qTopic ?? "barbarismes", status: "pending" as const })),
      );
    } else {
      const chosenTopic = topic ?? null;
      const answered = await repo.listAnsweredQuestionIds(user.id);
      questions = await repo.listApprovedQuestions(profile.variety, chosenTopic, count, answered);
      const missing = count - questions.length;
      if (missing > 0) {
        // Lote nuevo generado por IA: se guarda como "pending" para revisión y se reutiliza cuando se aprueba.
        const generated = await generateGrammarQuestions({ variety: profile.variety, topic: chosenTopic, count: missing });
        const inserted = await repo.insertQuestions(
          generated.map(({ topic: qTopic, ...q }) => ({
            ...q,
            variety: profile.variety,
            topic: chosenTopic ?? qTopic ?? "lexic",
            status: "pending" as const,
          })),
        );
        questions = [...questions, ...inserted];
      }
    }

    return NextResponse.json({ questions: questions.slice(0, count).map(toPublicQuestion), remaining });
  } catch (error) {
    console.error("[grammar/test]", error);
    return apiError("ai_failed", lang);
  }
}
