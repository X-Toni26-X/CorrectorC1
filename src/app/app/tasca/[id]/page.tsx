import Link from "next/link";
import { notFound } from "next/navigation";
import { Paywall } from "@/components/pricing-cards";
import { Card } from "@/components/ui";
import { CERTIFIERS, TASK_TYPE_CONFIG, VARIETY_CONFIG } from "@/config/exams";
import { fmt } from "@/i18n";
import { requireAppContext } from "@/lib/auth";
import { isDevPremiumEnabled, isStripeConfigured, isWaitlistMode } from "@/lib/env";
import { isOnWaitlist } from "@/lib/waitlist";
import { FREE_CORRECTIONS, isPremium } from "@/lib/plans";
import { splitInstructions } from "@/lib/task";
import { TaskEditor } from "./task-editor";

export default async function TaskPage({ params }: PageProps<"/app/tasca/[id]">) {
  const { id } = await params;
  const { dict, lang, profile, repo, user } = await requireAppContext(`/app/tasca/${id}`);
  if (!/^[A-Za-z0-9-]{1,64}$/.test(id)) notFound();
  const task = await repo.getTask(user.id, id);
  if (!task) notFound();
  const previous = await repo.listSubmissionsForTask(user.id, task.id);
  const { title, body } = splitInstructions(task.instructions);
  const exhausted = !isPremium(profile) && profile.free_corrections_used >= FREE_CORRECTIONS;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brand-700">
          {TASK_TYPE_CONFIG[task.task_type].label[lang]} · {VARIETY_CONFIG[task.variety].label} · {CERTIFIERS[task.certifier]?.label ?? task.certifier}
        </p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{title}</h1>
      </div>

      <Card>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{dict.task.instructions}</h2>
        <div className="prose-text mt-2 text-slate-800">{body}</div>
        <dl className="mt-5 grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-3">
          <div><dt className="text-slate-500">{dict.task.recipient}</dt><dd className="font-medium">{task.recipient}</dd></div>
          <div><dt className="text-slate-500">{dict.task.register}</dt><dd className="font-medium">{task.register}</dd></div>
          <div><dt className="text-slate-500">{dict.task.wordRange}</dt><dd className="font-medium">{fmt(dict.newTask.wordRange, { min: task.word_min, max: task.word_max })}</dd></div>
        </dl>
      </Card>

      {task.source_text ? (
        <details open className="rounded-2xl border border-slate-200 bg-white p-5">
          <summary className="cursor-pointer font-semibold">{dict.task.sourceText}</summary>
          <div className="prose-text mt-3 font-serif text-slate-800">{task.source_text}</div>
        </details>
      ) : null}

      {exhausted ? <Paywall dict={dict} stripeEnabled={isStripeConfigured} devPremium={isDevPremiumEnabled} waitlist={isWaitlistMode} waitlistJoined={await isOnWaitlist(user.id)} /> : null}

      <TaskEditor taskId={task.id} wordMin={task.word_min} wordMax={task.word_max} timeLimitMinutes={task.time_limit_minutes} disabled={exhausted} dict={dict} />

      {previous.length > 0 ? (
        <section>
          <h2 className="mb-2 font-semibold">{dict.task.previousSubmissions}</h2>
          <ul className="space-y-1 text-sm">
            {previous.map((s) => (
              <li key={s.id}>
                <Link className="text-brand-700 underline" href={`/app/resultat/${s.id}`}>
                  {new Date(s.created_at).toLocaleString(lang === "es" ? "es-ES" : "ca-ES")} — {s.overall_score.toLocaleString("ca-ES")}/10
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
