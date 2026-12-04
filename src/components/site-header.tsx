import Link from "next/link";
import type { Dictionary, UiLanguage } from "@/i18n";
import { LanguageSwitcher, LogoutButton } from "./client-actions";

export function SiteHeader({
  dict,
  lang,
  llengua,
  loggedIn,
  admin,
  beta = false,
}: {
  dict: Dictionary;
  lang: UiLanguage;
  llengua: string;
  loggedIn: boolean;
  admin: boolean;
  beta?: boolean;
}) {
  const caLabel = lang === "es" ? (llengua === "valenciano" ? "VAL" : "CAT") : llengua === "valencià" ? "VAL" : "CAT";
  return (
    <header className="border-b border-slate-200 bg-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:rounded focus:bg-white focus:px-3 focus:py-2">
        Salta al contingut
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href={loggedIn ? "/app" : "/"} className="text-lg font-extrabold tracking-tight text-slate-900">
          Apte<span className="ml-1.5 rounded-md bg-brand-600 px-1.5 py-0.5 align-middle text-xs font-bold text-white">C1</span>
          {beta ? <span className="ml-1.5 align-middle text-xs font-semibold uppercase tracking-wide text-emerald-700">{dict.pricing.beta}</span> : null}
        </Link>
        <nav aria-label="Principal" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-slate-700">
          {loggedIn ? (
            <>
              <Link href="/app" className="hover:text-slate-900">{dict.nav.app}</Link>
              <Link href="/app/nova" className="hover:text-slate-900">{dict.nav.newTask}</Link>
              <Link href="/app/gramatica" className="hover:text-slate-900">{dict.nav.grammar}</Link>
              <Link href="/compte" className="hover:text-slate-900">{dict.nav.account}</Link>
              {admin ? <Link href="/admin/llista" className="hover:text-slate-900">{dict.nav.admin}</Link> : null}
              <LogoutButton label={dict.nav.logout} />
            </>
          ) : (
            <>
              <Link href="/preus" className="hover:text-slate-900">{dict.nav.pricing}</Link>
              <Link href="/login" className="rounded-lg bg-brand-600 px-3 py-1.5 font-semibold text-white hover:bg-brand-700">
                {dict.nav.login}
              </Link>
            </>
          )}
          <LanguageSwitcher current={lang} labels={{ ca: caLabel, es: "ES", aria: dict.common.language }} />
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter({ dict }: { dict: Dictionary }) {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-medium">{dict.common.independent}</p>
        <nav aria-label="Legal" className="flex gap-4">
          <Link href="/privacitat" className="hover:text-slate-900">{dict.footer.privacy}</Link>
          <Link href="/termes" className="hover:text-slate-900">{dict.footer.terms}</Link>
          <Link href="/galetes" className="hover:text-slate-900">{dict.footer.cookies}</Link>
        </nav>
      </div>
    </footer>
  );
}
