import { CRITERIA_CONFIG } from "@/config/exams";
import type { Dictionary, UiLanguage } from "@/i18n";
import type { Grading } from "@/lib/schemas";
import { Card, cx } from "./ui";

export function ScoreHeader({ grading, dict }: { grading: Grading; dict: Dictionary }) {
  const apte = grading.estimated_result === "apte";
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card className="flex items-center gap-5">
        <div className="text-5xl font-extrabold tabular-nums text-slate-900">
          {grading.overall_score.toLocaleString("ca-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
          <span className="text-2xl font-semibold text-slate-400">/10</span>
        </div>
        <div className="text-sm font-semibold uppercase tracking-wide text-slate-500">{dict.result.overall}</div>
      </Card>
      <Card className={cx("flex items-center gap-4", apte ? "border-emerald-200 bg-emerald-50" : "border-red-200 bg-red-50")}>
        <span
          aria-hidden
          className={cx("flex h-12 w-12 items-center justify-center rounded-full text-2xl font-bold text-white", apte ? "bg-emerald-600" : "bg-red-600")}
        >
          {apte ? "✓" : "✗"}
        </span>
        <div>
          <div className="text-sm font-semibold uppercase tracking-wide text-slate-500">{dict.result.estimated}</div>
          <div className={cx("text-2xl font-bold", apte ? "text-emerald-800" : "text-red-800")}>
            {apte ? dict.result.apte : dict.result.no_apte}
          </div>
        </div>
      </Card>
    </div>
  );
}

export function CriteriaCards({ grading, lang }: { grading: Grading; lang: UiLanguage }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {grading.criteria.map((c) => {
        const config = CRITERIA_CONFIG[c.name];
        const pct = (c.score / c.max) * 100;
        const tone = c.score >= 4 ? "bg-emerald-500" : c.score >= 3 ? "bg-brand-600" : c.score >= 2 ? "bg-amber-500" : "bg-red-500";
        return (
          <li key={c.name}>
            <Card className="h-full">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-semibold text-slate-900">{config.label[lang]}</h3>
                <span className="text-lg font-bold tabular-nums">
                  {c.score}
                  <span className="text-sm text-slate-400">/{c.max}</span>
                </span>
              </div>
              <div
                className="mt-2 h-2 rounded-full bg-slate-100"
                role="meter"
                aria-valuemin={0}
                aria-valuemax={c.max}
                aria-valuenow={c.score}
                aria-label={config.label[lang]}
              >
                <div className={cx("h-2 rounded-full", tone)} style={{ width: `${pct}%` }} />
              </div>
              <p className="mt-3 text-sm text-slate-700">{c.comment}</p>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}

export function StrengthsAndTips({ grading, dict }: { grading: Grading; dict: Dictionary }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <h3 className="font-semibold text-slate-900">{dict.result.strengths}</h3>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
          {grading.strengths.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      </Card>
      <Card>
        <h3 className="font-semibold text-slate-900">{dict.result.tips}</h3>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-slate-700">
          {grading.priority_tips.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
