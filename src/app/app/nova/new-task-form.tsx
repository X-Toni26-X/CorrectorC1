"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { postJson } from "@/components/client-actions";
import { buttonStyles, cx, Notice } from "@/components/ui";
import { CERTIFIERS, TASK_TYPES, TASK_TYPE_CONFIG, VARIETIES, VARIETY_CONFIG, type TaskType, type Variety } from "@/config/exams";
import { fmt, type Dictionary, type UiLanguage } from "@/i18n";

export function NewTaskForm({ dict, lang, defaultVariety, defaultCertifier }: { dict: Dictionary; lang: UiLanguage; defaultVariety: Variety; defaultCertifier: string }) {
  const router = useRouter();
  const [variety, setVariety] = useState<Variety>(defaultVariety);
  const certifiers = useMemo(() => Object.values(CERTIFIERS).filter((c) => c.varieties.includes(variety)), [variety]);
  const [certifier, setCertifier] = useState(certifiers.some((c) => c.id === defaultCertifier) ? defaultCertifier : certifiers[0].id);
  const [taskType, setTaskType] = useState<TaskType>("carta_formal");
  const [timed, setTimed] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onVarietyChange = (v: Variety) => {
    setVariety(v);
    const list = Object.values(CERTIFIERS).filter((c) => c.varieties.includes(v));
    setCertifier(list[0].id);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    setError(null);
    // Guarda la elección como preferencia (también cambia la lengua de la interfaz).
    await postJson("/api/profile", { variety, certifier });
    const res = await postJson<{ id?: string }>("/api/tasks/generate", { variety, certifier, taskType, timed });
    if (res.ok && res.data.id) {
      router.push(`/app/tasca/${res.data.id}`);
      return;
    }
    if (res.status === 402) {
      router.refresh();
    }
    setError(res.data.error?.message ?? dict.common.error);
    setPending(false);
  };

  return (
    <form onSubmit={submit} className="space-y-8">
      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-slate-800">{dict.common.variety}</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {VARIETIES.map((v) => (
            <label key={v} className={cx("cursor-pointer rounded-xl border-2 bg-white p-4", variety === v ? "border-brand-600" : "border-slate-200 hover:border-slate-300")}>
              <input type="radio" name="variety" value={v} checked={variety === v} onChange={() => onVarietyChange(v)} className="sr-only" />
              <span className="block font-semibold">{VARIETY_CONFIG[v].label}</span>
              <span className="mt-1 block text-xs text-slate-500">{VARIETY_CONFIG[v].normative}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="certifier" className="mb-2 block text-sm font-semibold text-slate-800">{dict.common.certifier}</label>
        <select id="certifier" value={certifier} onChange={(e) => setCertifier(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 sm:w-auto">
          {certifiers.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-slate-800">{dict.common.taskType}</legend>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TASK_TYPES.map((t) => {
            const cfg = TASK_TYPE_CONFIG[t];
            return (
              <label key={t} className={cx("cursor-pointer rounded-xl border-2 bg-white p-4", taskType === t ? "border-brand-600" : "border-slate-200 hover:border-slate-300")}>
                <input type="radio" name="taskType" value={t} checked={taskType === t} onChange={() => setTaskType(t)} className="sr-only" />
                <span className="block font-semibold">{cfg.label[lang]}</span>
                <span className="mt-1 block text-xs text-slate-500">
                  {fmt(dict.newTask.wordRange, { min: cfg.wordMin, max: cfg.wordMax })} · {cfg.timeMinutes} {dict.common.minutes}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <label className="flex items-center gap-3 text-sm font-medium">
        <input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} className="h-5 w-5 rounded border-slate-300" />
        {dict.newTask.timed}
      </label>

      {error ? <Notice tone="error">{error}</Notice> : null}

      <button type="submit" disabled={pending} className={cx(buttonStyles.primary, "px-6 py-3 text-base")}>
        {pending ? dict.newTask.generating : dict.newTask.generate}
      </button>
    </form>
  );
}
