import { notFound } from "next/navigation";
import { CriteriaCards, ScoreHeader, StrengthsAndTips } from "@/components/grading-summary";
import { ResultView } from "@/components/result-view";
import { ButtonLink, Card, Notice } from "@/components/ui";
import { TASK_TYPE_CONFIG } from "@/config/exams";
import { fmt } from "@/i18n";
import { requireAppContext } from "@/lib/auth";
import { splitInstructions } from "@/lib/task";

export default async function ResultPage({ params }: PageProps<"/app/resultat/[id]">) {
  const { id } = await params;
  const { dict, lang, repo, user } = await requireAppContext(`/app/resultat/${id}`);
  if (!/^[A-Za-z0-9-]{1,64}$/.test(id)) notFound();
  const submission = await repo.getSubmission(user.id, id);
  if (!submission) notFound();
  const grading = submission.feedback;
  const { title } = splitInstructions(submission.task.instructions);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brand-700">{TASK_TYPE_CONFIG[submission.task.task_type].label[lang]} · {dict.result.title}</p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {fmt(dict.result.wordCount, { count: submission.word_count, min: submission.task.word_min, max: submission.task.word_max })}
        </p>
      </div>

      <ScoreHeader grading={grading} dict={dict} />
      <Notice tone="warning">{dict.result.disclaimer}</Notice>

      <section aria-labelledby="criteris">
        <h2 id="criteris" className="mb-3 text-xl font-bold">{dict.result.criteria}</h2>
        <CriteriaCards grading={grading} lang={lang} />
      </section>

      <StrengthsAndTips grading={grading} dict={dict} />

      <Card>
        <ResultView
          text={submission.response_text}
          improved={grading.improved_version}
          errors={grading.errors}
          auto={submission.flagged_barbarisms.map((b) => ({ start: b.start, end: b.end, suggestion: b.suggestion }))}
          dict={{ result: dict.result, errorTypes: dict.errorTypes }}
        />
      </Card>

      <div className="flex flex-wrap gap-3">
        <ButtonLink href={`/app/tasca/${submission.task.id}`} variant="secondary">{dict.result.newAttempt}</ButtonLink>
        <ButtonLink href="/app/nova">{dict.result.newTask}</ButtonLink>
      </div>
    </div>
  );
}
