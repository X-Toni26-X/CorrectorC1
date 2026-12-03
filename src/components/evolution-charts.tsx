"use client";

import { useState } from "react";
import { CRITERIA, CRITERIA_CONFIG, type CriterionName } from "@/config/exams";
import type { UiLanguage } from "@/i18n";
import type { EvolutionPoint } from "@/lib/recurring";
import { cx } from "./ui";

/**
 * Evolución por criterio como pequeños múltiplos: un gráfico de una sola serie
 * por criterio (escala fija 0–5), con tooltip al pasar el cursor o enfocar cada
 * punto y una vista alternativa en tabla.
 */

const W = 260;
const H = 96;
const PAD = { top: 10, right: 12, bottom: 18, left: 22 };

function formatDate(iso: string, lang: UiLanguage) {
  return new Date(iso).toLocaleDateString(lang === "es" ? "es-ES" : "ca-ES", { day: "numeric", month: "short" });
}

function Sparkline({ points, criterion, lang }: { points: EvolutionPoint[]; criterion: CriterionName; lang: UiLanguage }) {
  const [hover, setHover] = useState<number | null>(null);
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
  const y = (v: number) => PAD.top + innerH - (v / 5) * innerH;
  const values = points.map((p) => p.scores[criterion] ?? 0);
  const path = values.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const label = CRITERIA_CONFIG[criterion].label[lang];
  const last = values[values.length - 1];
  const first = values[0];
  const delta = last - first;

  return (
    <figure className="rounded-xl border border-slate-200 bg-white p-3">
      <figcaption className="flex items-baseline justify-between text-sm">
        <span className="font-semibold text-slate-900">{label}</span>
        <span className="tabular-nums text-slate-600">
          {last}/5{" "}
          <span className={cx("text-xs", delta > 0 ? "text-emerald-700" : delta < 0 ? "text-red-700" : "text-slate-500")}>
            ({delta > 0 ? "+" : ""}{delta})
          </span>
        </span>
      </figcaption>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 w-full" role="img" aria-label={`${label}: ${values.join(", ")}`}>
          {[0, 2.5, 5].map((g) => (
            <g key={g}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(g)} y2={y(g)} stroke="#e2e8f0" strokeWidth={1} />
              <text x={PAD.left - 6} y={y(g) + 3} textAnchor="end" fontSize="9" fill="#64748b">{g}</text>
            </g>
          ))}
          <path d={path} fill="none" stroke="var(--color-series-1)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {hover !== null ? (
            <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + innerH} stroke="#94a3b8" strokeWidth={1} strokeDasharray="2 2" />
          ) : null}
          {values.map((v, i) => (
            <g key={i}>
              <circle cx={x(i)} cy={y(v)} r={hover === i ? 5 : 4} fill="var(--color-series-1)" stroke="#fff" strokeWidth={2} />
              {/* Zona sensible más grande que el punto */}
              <rect
                x={x(i) - 12}
                y={PAD.top}
                width={24}
                height={innerH}
                fill="transparent"
                tabIndex={0}
                aria-label={`${formatDate(points[i].date, lang)}: ${v}/5`}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
              />
            </g>
          ))}
        </svg>
        {hover !== null ? (
          <div
            className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full rounded-md bg-slate-900 px-2 py-1 text-xs text-white shadow"
            style={{ left: `${(x(hover) / W) * 100}%` }}
          >
            {formatDate(points[hover].date, lang)} · <strong>{values[hover]}/5</strong>
          </div>
        ) : null}
      </div>
    </figure>
  );
}

export function EvolutionCharts({ points, lang, labels }: { points: EvolutionPoint[]; lang: UiLanguage; labels: { table: string; chart: string; date: string; score: string } }) {
  const [asTable, setAsTable] = useState(false);
  return (
    <div>
      <div className="mb-3 flex justify-end">
        <button type="button" className="text-sm font-medium text-brand-700 underline" onClick={() => setAsTable((v) => !v)}>
          {asTable ? labels.chart : labels.table}
        </button>
      </div>
      {asTable ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th scope="col" className="px-3 py-2">{labels.date}</th>
                {CRITERIA.map((c) => (
                  <th key={c} scope="col" className="px-3 py-2">{CRITERIA_CONFIG[c].label[lang]}</th>
                ))}
                <th scope="col" className="px-3 py-2">{labels.score}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {points.map((p) => (
                <tr key={p.submissionId}>
                  <td className="px-3 py-2">{formatDate(p.date, lang)}</td>
                  {CRITERIA.map((c) => (
                    <td key={c} className="px-3 py-2">{p.scores[c]}</td>
                  ))}
                  <td className="px-3 py-2 font-semibold">{p.overall.toLocaleString("ca-ES")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CRITERIA.map((c) => (
            <Sparkline key={c} points={points} criterion={c} lang={lang} />
          ))}
        </div>
      )}
    </div>
  );
}
