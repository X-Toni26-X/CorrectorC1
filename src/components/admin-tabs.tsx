import Link from "next/link";
import type { Dictionary } from "@/i18n";
import { cx } from "./ui";

export function AdminTabs({ dict, current }: { dict: Dictionary; current: "questions" | "waitlist" }) {
  const tabs = [
    { key: "waitlist", href: "/admin/llista", label: dict.admin.waitlistTab },
    { key: "questions", href: "/admin/preguntes", label: dict.admin.questionsTab },
  ] as const;
  return (
    <nav className="mb-6 flex gap-4 border-b border-slate-200" aria-label="Admin">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          aria-current={current === t.key ? "page" : undefined}
          className={cx(
            "-mb-px border-b-2 px-1 pb-2 text-sm font-semibold",
            current === t.key ? "border-brand-600 text-brand-700" : "border-transparent text-slate-600 hover:text-slate-900",
          )}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
