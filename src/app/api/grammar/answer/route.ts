import { NextResponse } from "next/server";
import { apiError, readJson, zodIssues } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { isCorrectAnswer } from "@/lib/grammar";
import { FREE_GRAMMAR_QUESTIONS, isPremium } from "@/lib/plans";
import { grammarAnswerRequestSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return apiError("unauthorized");
  const repo = await getRepo();
  const profile = await repo.getProfile(user.id);
  if (!profile) return apiError("unauthorized");
  const lang = profile.ui_language;

  const parsed = grammarAnswerRequestSchema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("invalid_input", lang, { issues: zodIssues(parsed.error) });

  let answers = parsed.data.answers;
  if (!isPremium(profile)) {
    const remaining = Math.max(0, FREE_GRAMMAR_QUESTIONS - (await repo.countGrammarAnswers(user.id)));
    if (remaining === 0) return apiError("payment_required", lang);
    answers = answers.slice(0, remaining);
  }

  const questions = await repo.getQuestionsByIds(answers.map((a) => a.questionId));
  const byId = new Map(questions.map((q) => [q.id, q]));

  const results = answers.flatMap((a) => {
    const q = byId.get(a.questionId);
    if (!q) return [];
    return [{
      questionId: q.id,
      answer: a.answer,
      isCorrect: isCorrectAnswer(q, a.answer),
      correctAnswer: q.correct_answer.split("|")[0].trim(),
      explanation: q.explanation,
    }];
  });

  if (results.length > 0) {
    await repo.insertAnswers(user.id, results.map((r) => ({ question_id: r.questionId, is_correct: r.isCorrect })));
  }

  return NextResponse.json({ results });
}
