"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { buttonStyles, Card, cx } from "@/components/ui";
import { GRAMMAR_TOPIC_LABELS, VARIETY_CONFIG } from "@/config/exams";
import type { Dictionary } from "@/i18n";
import type { GrammarQuestionRow } from "@/lib/db/types";

export function QuestionEditor({ q, dict }: { q: GrammarQuestionRow; dict: Dictionary }) {
  const router = useRouter();
  const [question, setQuestion] = useState(q.question);
  const [options, setOptions] = useState(q.options.join("\n"));
  const [answer, setAnswer] = useState(q.correct_answer);
  const [explanation, setExplanation] = useState(q.explanation);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (status: "pending" | "approved") => {
    setPending(true);
    setError(null);
    const res = await fetch("/api/admin/questions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: q.id,
        question,
        options: options.split("\n").map((o) => o.trim()).filter(Boolean),
        correct_answer: answer,
        explanation,
        status,
      }),
    });
    setPending(false);
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: { message?: string; issues?: Array<{ message: string }> } };
      setError(data.error?.issues?.map((i) => i.message).join(" · ") ?? data.error?.message ?? dict.common.error);
      return;
    }
    router.refresh();
  };

  const remove = async () => {
    if (!window.confirm(dict.admin.delete + "?")) return;
    setPending(true);
    await fetch("/api/admin/questions", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: q.id }) });
    router.refresh();
  };

  const field = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";
  return (
    <Card>
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {VARIETY_CONFIG[q.variety].label} · {dict.admin.topic}: {GRAMMAR_TOPIC_LABELS[q.topic]?.ca ?? q.topic}
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="block text-sm md:col-span-2">
          <span className="mb-1 block font-medium">{dict.admin.question}</span>
          <textarea className={field} rows={2} value={question} onChange={(e) => setQuestion(e.target.value)} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">{dict.admin.options}</span>
          <textarea className={field} rows={4} value={options} onChange={(e) => setOptions(e.target.value)} />
        </label>
        <div className="space-y-3">
          <label className="block text-sm">
            <span className="mb-1 block font-medium">{dict.admin.answer}</span>
            <input className={field} value={answer} onChange={(e) => setAnswer(e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">{dict.admin.explanation}</span>
            <textarea className={field} rows={3} value={explanation} onChange={(e) => setExplanation(e.target.value)} />
          </label>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {q.status === "pending" ? (
          <button type="button" disabled={pending} className={buttonStyles.primary} onClick={() => save("approved")}>{dict.admin.approve}</button>
        ) : (
          <>
            <button type="button" disabled={pending} className={buttonStyles.primary} onClick={() => save("approved")}>{dict.common.save}</button>
            <button type="button" disabled={pending} className={buttonStyles.secondary} onClick={() => save("pending")}>{dict.admin.unapprove}</button>
          </>
        )}
        {q.status === "pending" ? (
          <button type="button" disabled={pending} className={buttonStyles.secondary} onClick={() => save("pending")}>{dict.common.save}</button>
        ) : null}
        <button type="button" disabled={pending} className={cx(buttonStyles.ghost, "text-red-700")} onClick={remove}>{dict.admin.delete}</button>
      </div>
      {error ? <p role="alert" className="mt-2 text-sm text-red-700">{error}</p> : null}
    </Card>
  );
}
