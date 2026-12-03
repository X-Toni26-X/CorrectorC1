"use client";

import { useId, useMemo, useState } from "react";
import { ERROR_TYPES, type ErrorType } from "@/config/exams";
import type { Dictionary } from "@/i18n";
import { fmt } from "@/i18n";
import { buildSegments, type HighlightAuto, type HighlightError } from "@/lib/highlight";
import { AUTO_STYLE, ERROR_STYLES } from "./error-styles";
import { cx } from "./ui";

interface Props {
  text: string;
  improved: string;
  errors: HighlightError[];
  auto: HighlightAuto[];
  dict: Pick<Dictionary, "result" | "errorTypes">;
}

function HighlightedText({ text, errors, auto, dict }: Omit<Props, "improved">) {
  const segments = useMemo(() => buildSegments(text, errors, auto), [text, errors, auto]);
  const [active, setActive] = useState<number | null>(null);
  const baseId = useId();

  return (
    <div className="prose-text rounded-xl bg-slate-50 p-4 font-serif text-[17px] text-slate-900 sm:p-6">
      {segments.map((seg, i) => {
        if (seg.kind === "text") return <span key={i}>{seg.text}</span>;
        const popoverId = `${baseId}-${i}`;
        const isOpen = active === i;
        const label = seg.kind === "error" ? dict.errorTypes[seg.error.type] : dict.result.barbarismsDetected;
        return (
          <span key={i} className="relative">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-describedby={isOpen ? popoverId : undefined}
              onClick={() => setActive(isOpen ? null : i)}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive((cur) => (cur === i ? null : cur))}
              onFocus={() => setActive(i)}
              onBlur={() => setActive((cur) => (cur === i ? null : cur))}
              className={cx("cursor-help rounded-sm px-0.5 font-serif", seg.kind === "error" ? ERROR_STYLES[seg.error.type].mark : AUTO_STYLE)}
            >
              {seg.text}
              <span className="sr-only"> ({label})</span>
            </button>
            {isOpen ? (
              <span
                id={popoverId}
                role="tooltip"
                className="absolute left-0 top-full z-20 mt-1 block w-64 max-w-[80vw] whitespace-normal rounded-lg border border-slate-200 bg-white p-3 font-sans text-sm leading-snug shadow-lg sm:w-72"
              >
                <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</span>
                {seg.kind === "error" ? (
                  <>
                    <span className="mt-1 block">
                      <span className="text-slate-500 line-through">{seg.error.fragment}</span>{" "}
                      → <strong className="text-emerald-700">{seg.error.correction || "—"}</strong>
                    </span>
                    <span className="mt-1 block text-slate-700">{seg.error.explanation}</span>
                  </>
                ) : (
                  <span className="mt-1 block">→ <strong className="text-emerald-700">{seg.suggestion}</strong></span>
                )}
              </span>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}

export function ResultView({ text, improved, errors, auto, dict }: Props) {
  const tabs = [
    { id: "text", label: dict.result.tabText },
    { id: "improved", label: dict.result.tabImproved },
    { id: "errors", label: dict.result.tabErrors },
  ] as const;
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("text");
  const baseId = useId();
  const presentTypes = ERROR_TYPES.filter((t) => errors.some((e) => e.type === t));

  return (
    <div>
      <div role="tablist" aria-label={dict.result.title} className="flex flex-wrap gap-1 border-b border-slate-200">
        {tabs.map((t) => (
          <button
            key={t.id}
            id={`${baseId}-tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            aria-controls={`${baseId}-panel-${t.id}`}
            onClick={() => setTab(t.id)}
            className={cx(
              "-mb-px border-b-2 px-4 py-2 text-sm font-semibold",
              tab === t.id ? "border-brand-600 text-brand-700" : "border-transparent text-slate-600 hover:text-slate-900",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div id={`${baseId}-panel-${tab}`} role="tabpanel" aria-labelledby={`${baseId}-tab-${tab}`} className="pt-4">
        {tab === "text" ? (
          <>
            <p className="mb-3 text-sm text-slate-600">{dict.result.hoverHint}</p>
            {presentTypes.length > 0 || auto.length > 0 ? (
              <ul aria-label={dict.result.legend} className="mb-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-700">
                {presentTypes.map((t: ErrorType) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <span aria-hidden className={cx("inline-block h-2.5 w-2.5 rounded-full", ERROR_STYLES[t].dot)} />
                    {dict.errorTypes[t]}
                  </li>
                ))}
                {auto.length > 0 ? (
                  <li className="flex items-center gap-1.5">
                    <span aria-hidden className={cx("inline-block w-4", AUTO_STYLE)} />
                    {dict.result.barbarismsDetected}
                  </li>
                ) : null}
              </ul>
            ) : null}
            <HighlightedText text={text} errors={errors} auto={auto} dict={dict} />
          </>
        ) : null}

        {tab === "improved" ? (
          <div className="prose-text rounded-xl bg-emerald-50/60 p-4 font-serif text-[17px] text-slate-900 sm:p-6">{improved}</div>
        ) : null}

        {tab === "errors" ? (
          errors.length === 0 ? (
            <p className="text-slate-600">{dict.result.noErrors}</p>
          ) : (
            <>
              <p className="mb-3 text-sm text-slate-600">{fmt(dict.result.errorsCount, { count: errors.length })}</p>
              <ol className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                {errors.map((e, i) => (
                  <li key={i} className="flex flex-col gap-1 p-3 sm:flex-row sm:items-start sm:gap-4">
                    <span className="flex w-36 shrink-0 items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <span aria-hidden className={cx("inline-block h-2.5 w-2.5 rounded-full", ERROR_STYLES[e.type].dot)} />
                      {dict.errorTypes[e.type]}
                    </span>
                    <span className="flex-1 text-sm">
                      <span className="text-slate-500 line-through">{e.fragment}</span> →{" "}
                      <strong className="text-emerald-700">{e.correction || "—"}</strong>
                      <span className="mt-0.5 block text-slate-700">{e.explanation}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </>
          )
        ) : null}
      </div>
    </div>
  );
}
