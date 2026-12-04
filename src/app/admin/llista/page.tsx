import { AdminTabs } from "@/components/admin-tabs";
import { Notice, PageTitle } from "@/components/ui";
import { fmt } from "@/i18n";
import { requireAppContext } from "@/lib/auth";
import { getAdminRepo } from "@/lib/db";

export default async function AdminWaitlistPage() {
  const { dict, lang, admin } = await requireAppContext("/admin/llista");
  const a = dict.admin;
  if (!admin) {
    return (
      <div>
        <PageTitle>{a.waitlistTitle}</PageTitle>
        <Notice tone="error">{a.forbidden}</Notice>
      </div>
    );
  }
  const repo = getAdminRepo();
  const [count, entries] = await Promise.all([repo.adminCountWaitlist(), repo.adminListWaitlist(500)]);
  const dateFmt = new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "ca-ES", { dateStyle: "medium", timeStyle: "short" });

  return (
    <div>
      <AdminTabs dict={dict} current="waitlist" />
      <PageTitle subtitle={fmt(a.waitlistCount, { n: count })}>{a.waitlistTitle}</PageTitle>
      {entries.length === 0 ? (
        <p className="text-slate-600">{a.waitlistEmpty}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th scope="col" className="px-3 py-2">{a.colEmail}</th>
                <th scope="col" className="px-3 py-2">{a.colDate}</th>
                <th scope="col" className="px-3 py-2">{a.colComment}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.map((e) => (
                <tr key={e.user_id} className="align-top">
                  <td className="whitespace-nowrap px-3 py-2 font-medium">{e.email}</td>
                  <td className="whitespace-nowrap px-3 py-2 tabular-nums text-slate-600">{dateFmt.format(new Date(e.created_at))}</td>
                  <td className="px-3 py-2 text-slate-700">{e.comment ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
