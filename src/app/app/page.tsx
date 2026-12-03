import Link from "next/link";
import { ERROR_STYLES } from "@/components/error-styles";
import { EvolutionCharts } from "@/components/evolution-charts";
import { Badge, ButtonLink, Card, cx, Notice, PageTitle } from "@/components/ui";
import { TASK_TYPE_CONFIG } from "@/config/exams";
import { fmt } from "@/i18n";
import { requireAppContext } from "@/lib/auth";
import { FREE_CORRECTIONS, isPremium } from "@/lib/plans";
import { aggregateRecurringErrors, buildEvolution } from "@/lib/recurring";
import { splitInstructions } from "@/lib/task";

export default async function DashboardPage() {
  const { dict, lang, profile, repo, user } = await requireAppContext("/app");
  const d = dict.dashboard;
  const submissions = await repo.listSubmissions(user.id, 100);
  const evolution = buildEvolution(submissions);
  const recurring = aggregateRecurringErrors(submissions, 10);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageTitle>{d.title}</PageTitle>
        <ButtonLink href="/app/nova" className="mb-6">{d.newTask}</ButtonLink>
      </div>

      {!isPremium(profile) ? (
        <Notice tone={profile.free_corrections_used >= FREE_CORRECTIONS ? "warning" : "info"}>
          {fmt(d.freeUsage, { used: Math.min(profile.free_corrections_used, FREE_CORRECTIONS), max: FREE_CORRECTIONS })}{" "}
          {profile.free_corrections_used >= FREE_CORRECTIONS ? (
            <Link href="/preus" className="font-semibold underline">{dict.pricing.subscribe}</Link>
          ) : null}
        </Notice>
      ) : null}

      <section aria-labelledby="evolucio">
        <h2 id="evolucio" className="mb-4 text-xl font-bold">{d.evolution}</h2>
        {evolution.length < 2 ? (
          <p className="text-slate-600">{d.evolutionEmpty}</p>
        ) : (
          <EvolutionCharts points={evolution} lang={lang} labels={{ table: d.tableView, chart: d.chartView, date: d.date, score: d.score }} />
        )}
      </section>

      <section aria-labelledby="recurrents">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="recurrents" className="text-xl font-bold">{d.recurring}</h2>
          {recurring.length > 0 ? (
            <ButtonLink href="/app/gramatica?mode=recurring" variant="secondary">{d.recurringTest}</ButtonLink>
          ) : null}
        </div>
        {recurring.length === 0 ? (
          <p className="text-slate-600">{d.recurringEmpty}</p>
        ) : (
          <ol className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {recurring.map((e) => (
              <li key={e.key} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
                <span className="w-16 shrink-0 font-bold tabular-nums text-slate-900">{e.count}× </span>
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-500">
                  <span aria-hidden className={cx("h-2.5 w-2.5 rounded-full", ERROR_STYLES[e.type].dot)} />
                  {dict.errorTypes[e.type]}
                </span>
                <span className="flex-1">
                  <span className="text-slate-500 line-through">{e.fragment}</span> →{" "}
                  <strong className="text-emerald-700">{e.correction}</strong>
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section aria-labelledby="historial">
        <h2 id="historial" className="mb-4 text-xl font-bold">{d.history}</h2>
        {submissions.length === 0 ? (
          <Card>
            <p className="text-slate-600">{d.noHistory}</p>
            <ButtonLink href="/app/nova" className="mt-4">{d.newTask}</ButtonLink>
          </Card>
        ) : (
          <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {submissions.map((s) => (
              <li key={s.id}>
                <Link href={`/app/resultat/${s.id}`} className="flex flex-wrap items-center gap-3 px-4 py-3 hover:bg-slate-50">
                  <span className="w-24 text-sm text-slate-500">
                    {new Date(s.created_at).toLocaleDateString(lang === "es" ? "es-ES" : "ca-ES")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-slate-900">{splitInstructions(s.task.instructions).title}</span>
                    <span className="text-xs text-slate-500">{TASK_TYPE_CONFIG[s.task.task_type].label[lang]}</span>
                  </span>
                  <span className="font-bold tabular-nums">{s.overall_score.toLocaleString("ca-ES")}</span>
                  <Badge className={s.estimated_result === "apte" ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}>
                    {s.estimated_result === "apte" ? dict.result.apte : dict.result.no_apte}
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
