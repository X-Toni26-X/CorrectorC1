"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { postJson } from "@/components/client-actions";
import { buttonStyles, cx, Notice } from "@/components/ui";
import { MAX_WORDS_PER_TEXT } from "@/config/exams";
import { fmt, type Dictionary } from "@/i18n";
import { countWords, wordRangeStatus } from "@/lib/words";

function draftKey(taskId: string) {
  return `correctorc1:draft:${taskId}`;
}

function readDraft(taskId: string): string {
  try {
    return window.localStorage.getItem(draftKey(taskId)) ?? "";
  } catch {
    return "";
  }
}

function writeDraft(taskId: string, text: string) {
  try {
    if (text) window.localStorage.setItem(draftKey(taskId), text);
    else window.localStorage.removeItem(draftKey(taskId));
  } catch {
    // localStorage no disponible (modo privado, cuota llena…): se ignora.
  }
}

function formatTime(totalSeconds: number) {
  const m = Math.floor(Math.abs(totalSeconds) / 60);
  const s = Math.abs(totalSeconds) % 60;
  return `${totalSeconds < 0 ? "-" : ""}${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function TaskEditor({
  taskId,
  wordMin,
  wordMax,
  timeLimitMinutes,
  disabled,
  dict,
}: {
  taskId: string;
  wordMin: number;
  wordMax: number;
  timeLimitMinutes: number | null;
  disabled: boolean;
  dict: Dictionary;
}) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number | null>(timeLimitMinutes ? timeLimitMinutes * 60 : null);
  const [running, setRunning] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Carga el borrador guardado (solo en el cliente).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lectura única de localStorage tras montar
    setText(readDraft(taskId));
    setLoaded(true);
  }, [taskId]);

  // Guarda el borrador con un pequeño retardo.
  useEffect(() => {
    if (!loaded) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => writeDraft(taskId, text), 500);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [text, taskId, loaded]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setRemaining((r) => (r === null ? r : r - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  const count = countWords(text);
  const range = wordRangeStatus(count, wordMin, wordMax);
  const tooLong = count > MAX_WORDS_PER_TEXT;

  const submit = async () => {
    if (!text.trim() || tooLong) return;
    if (range.status === "under" && !window.confirm(dict.task.confirmShort)) return;
    setPending(true);
    setError(null);
    const res = await postJson<{ id?: string }>("/api/submissions/grade", { taskId, responseText: text });
    if (res.ok && res.data.id) {
      writeDraft(taskId, "");
      router.push(`/app/resultat/${res.data.id}`);
      return;
    }
    if (res.status === 402) router.refresh();
    setError(res.data.error?.message ?? dict.common.error);
    setPending(false);
  };

  const statusLabel = range.status === "ok" ? dict.task.inRange : range.status === "under" ? dict.task.underRange : dict.task.overRange;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label htmlFor="response" className="text-lg font-semibold">{dict.task.yourText}</label>
        {remaining !== null ? (
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-600">{dict.task.timer}</span>
            <span
              className={cx("rounded-lg px-2.5 py-1 font-mono text-lg font-bold tabular-nums", remaining <= 0 ? "bg-red-100 text-red-800" : remaining <= 300 ? "bg-amber-100 text-amber-900" : "bg-slate-100 text-slate-900")}
              aria-live={remaining <= 0 ? "assertive" : "off"}
            >
              {formatTime(remaining)}
            </span>
            <button type="button" className={buttonStyles.secondary} onClick={() => setRunning((r) => !r)}>
              {running ? dict.task.pauseTimer : dict.task.startTimer}
            </button>
          </div>
        ) : null}
      </div>

      {remaining !== null && remaining <= 0 ? <Notice tone="warning">{dict.task.timeUp}</Notice> : null}

      <textarea
        id="response"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={dict.task.placeholder}
        rows={18}
        spellCheck={false}
        lang="ca"
        aria-describedby="word-count"
        className="w-full rounded-xl border border-slate-300 bg-white p-4 font-serif text-[17px] leading-relaxed shadow-inner"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p id="word-count" className="text-sm" aria-live="polite">
          <span className="font-semibold tabular-nums">{fmt(dict.task.wordCount, { count })}</span>{" "}
          <span className="text-slate-500">({wordMin}–{wordMax})</span>{" "}
          <span className={cx("ml-1 rounded-full px-2 py-0.5 text-xs font-semibold", range.status === "ok" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900")}>
            {statusLabel}
          </span>
          {loaded && text ? <span className="ml-3 text-xs text-slate-400">{dict.task.draftSaved}</span> : null}
        </p>
        <button type="button" onClick={submit} disabled={disabled || pending || !text.trim() || tooLong} className={cx(buttonStyles.primary, "px-6 py-3 text-base")}>
          {pending ? dict.task.submitting : dict.task.submit}
        </button>
      </div>

      {tooLong ? <Notice tone="error">{fmt(dict.task.tooLong, { max: MAX_WORDS_PER_TEXT })}</Notice> : null}
      {error ? <Notice tone="error">{error}</Notice> : null}
    </div>
  );
}
