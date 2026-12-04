import Link from "next/link";
import { AdminTabs } from "@/components/admin-tabs";
import { Notice, PageTitle, cx } from "@/components/ui";
import { requireAppContext } from "@/lib/auth";
import { getAdminRepo } from "@/lib/db";
import { QuestionEditor } from "./question-editor";

export default async function AdminQuestionsPage({ searchParams }: PageProps<"/admin/preguntes">) {
  const { dict, admin } = await requireAppContext("/admin/preguntes");
  if (!admin) {
    return (
      <div>
        <PageTitle>{dict.admin.title}</PageTitle>
        <Notice tone="error">{dict.admin.forbidden}</Notice>
      </div>
    );
  }
  const params = await searchParams;
  const status = params.status === "approved" ? "approved" : "pending";
  const questions = await getAdminRepo().adminListQuestions(status, 100);

  return (
    <div>
      <AdminTabs dict={dict} current="questions" />
      <PageTitle>{dict.admin.title}</PageTitle>
      <nav className="mb-6 flex gap-2" aria-label={dict.admin.title}>
        {(["pending", "approved"] as const).map((s) => (
          <Link
            key={s}
            href={`/admin/preguntes?status=${s}`}
            aria-current={status === s ? "page" : undefined}
            className={cx("rounded-lg px-3 py-1.5 text-sm font-semibold", status === s ? "bg-slate-900 text-white" : "bg-white text-slate-700 hover:bg-slate-100")}
          >
            {s === "pending" ? dict.admin.pending : dict.admin.approved}
          </Link>
        ))}
      </nav>
      {questions.length === 0 ? (
        <p className="text-slate-600">{dict.admin.empty}</p>
      ) : (
        <div className="space-y-4">
          {questions.map((q) => (
            <QuestionEditor key={`${q.id}-${q.status}`} q={q} dict={dict} />
          ))}
        </div>
      )}
    </div>
  );
}
