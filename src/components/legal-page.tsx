import type { ReactNode } from "react";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl space-y-4 text-slate-800 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_p]:leading-relaxed">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="text-sm text-slate-500">{updated}</p>
      {children}
    </article>
  );
}
