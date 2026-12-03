"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { postJson } from "@/components/client-actions";
import { buttonStyles, Card, cx, Notice } from "@/components/ui";
import { GRAMMAR_TOPICS, GRAMMAR_TOPIC_LABELS, type GrammarTopic } from "@/config/exams";
import { fmt, type Dictionary, type UiLanguage } from "@/i18n";
import type { PublicQuestion } from "@/lib/grammar";

interface Result {
  questionId: string;
  answer: string;
  isCorrect: boolean;
  correctAnswer: string;
  explanation: string;
}

type Mode = "topic" | "review" | "recurring";

export function GrammarTrainer({
  dict,
  lang,
  initialMode,
  remaining: initialRemaining,
  hasRecurring,
  exhausted,
}: {
  dict: Dictionary;
  lang: UiLanguage;
  initialMode: Mode | null;
  remaining: number | null;
  hasRecurring: boolean;
  exhausted: boolean;
}) {
  const g = dict.grammar;
  const router = useRouter();
  const [questions, setQuestions] = useState<PublicQuestion[] | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, Result> | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [remaining, setRemaining] = useState(initialRemaining);
  const started = useRef(false);

  const start = async (mode: Mode, topic?: GrammarTopic) => {
    setPending(true);
    setError(null);
    setNotice(null);
    setResults(null);
    setAnswers({});
    const res = await postJson<{ questions?: PublicQuestion[]; remaining?: number | null }>("/api/grammar/test", { mode, topic, count: 10 });
    setPending(false);
    if (!res.ok || !res.data.questions) {
      if (res.status === 402) router.refresh();
      setError(res.data.error?.message ?? dict.common.error);
      return;
    }
    if (res.data.questions.length === 0) {
      setNotice(mode === "review" ? g.reviewEmpty : dict.common.error);
      setQuestions(null);
      return;
    }
    setQuestions(res.data.questions);
  };

  useEffect(() => {
    if (initialMode && !started.current && !exhausted) {
      started.current = true;
      void start(initialMode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al montar
  }, []);

  const check = async () => {
    if (!questions) return;
    setPending(true);
    const res = await postJson<{ results?: Result[] }>("/api/grammar/answer", {
      answers: questions.map((q) => ({ questionId: q.id, answer: answers[q.id] ?? "" })),
    });
    setPending(false);
    if (!res.ok || !res.data.results) {
      setError(res.data.error?.message ?? dict.common.error);
      return;
    }
    setResults(Object.fromEntries(res.data.results.map((r) => [r.questionId, r])));
    if (remaining !== null) setRemaining(Math.max(0, remaining - res.data.results.length));
  };

  const correctCount = results ? Object.values(results).filter((r) => r.isCorrect).length : 0;

  if (exhausted) return null;

  return (
    <div className="space-y-6">
      {remaining !== null ? <p className="text-sm text-slate-600">{fmt(g.remaining, { count: remaining })}</p> : null}

      {!questions ? (
        <>
          <section>
            <h2 className="mb-3 font-semibold">{g.byTopic}</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {GRAMMAR_TOPICS.map((t) => (
                <button key={t} type="button" disabled={pending} onClick={() => start("topic", t)} className={cx(buttonStyles.secondary, "justify-start py-3")}>
                  {GRAMMAR_TOPIC_LABELS[t][lang]}
                </button>
              ))}
            </div>
          </section>
          <div className="flex flex-wrap gap-3">
            <button type="button" disabled={pending} onClick={() => start("review")} className={buttonStyles.primary}>{g.review}</button>
            {hasRecurring ? (
              <button type="button" disabled={pending} onClick={() => start("recurring")} className={buttonStyles.secondary}>{g.recurring}</button>
            ) : null}
          </div>
          {pending ? <p className="text-slate-600" role="status">{g.generating}</p> : null}
        </>
      ) : (
        <>
          <ol className="space-y-4">
            {questions.map((q, i) => {
              const r = results?.[q.id];
              return (
                <li key={q.id}>
                  <Card className={cx(r ? (r.isCorrect ? "border-emerald-300" : "border-red-300") : "")}>
                    <fieldset>
                      <legend className="font-medium text-slate-900">
                        <span className="mr-2 text-slate-400">{i + 1}.</span>
                        {q.question}
                      </legend>
                      {q.options.length > 0 ? (
                        <div className="mt-3 space-y-2">
                          {q.options.map((opt) => (
                            <label key={opt} className={cx("flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2", answers[q.id] === opt ? "border-brand-600 bg-brand-50" : "border-slate-200")}>
                              <input
                                type="radio"
                                name={q.id}
                                value={opt}
                                disabled={Boolean(results)}
                                checked={answers[q.id] === opt}
                                onChange={() => setAnswers((a) => ({ ...a, [q.id]: opt }))}
                              />
                              {opt}
                            </label>
                          ))}
                        </div>
                      ) : (
                        <input
                          type="text"
                          aria-label={g.typeAnswer}
                          placeholder={g.typeAnswer}
                          disabled={Boolean(results)}
                          value={answers[q.id] ?? ""}
                          onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                          className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 sm:w-72"
                        />
                      )}
                    </fieldset>
                    {r ? (
                      <div className="mt-3 text-sm" role="status">
                        <p className={cx("font-semibold", r.isCorrect ? "text-emerald-700" : "text-red-700")}>
                          {r.isCorrect ? `✓ ${g.correct}` : `✗ ${g.incorrect}`}
                          {!r.isCorrect ? <span className="font-normal text-slate-700"> — {g.correctAnswer}: <strong>{r.correctAnswer}</strong></span> : null}
                        </p>
                        <p className="mt-1 text-slate-700">{r.explanation}</p>
                      </div>
                    ) : null}
                  </Card>
                </li>
              );
            })}
          </ol>
          {results ? (
            <div className="flex flex-wrap items-center gap-4">
              <p className="text-lg font-bold">{fmt(g.score, { correct: correctCount, total: questions.length })}</p>
              <button type="button" className={buttonStyles.primary} onClick={() => { setQuestions(null); setResults(null); router.refresh(); }}>{g.again}</button>
            </div>
          ) : (
            <button type="button" disabled={pending} onClick={check} className={buttonStyles.primary}>{g.check}</button>
          )}
        </>
      )}

      {notice ? <Notice>{notice}</Notice> : null}
      {error ? <Notice tone="error">{error}</Notice> : null}
    </div>
  );
}
