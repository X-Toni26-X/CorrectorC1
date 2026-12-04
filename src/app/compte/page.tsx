import { DevPlanButton, RedirectButton } from "@/components/client-actions";
import { ButtonLink, Card, Notice, PageTitle } from "@/components/ui";
import { fmt } from "@/i18n";
import { requireAppContext } from "@/lib/auth";
import { isDevPremiumEnabled, isLocalMode, isStripeConfigured } from "@/lib/env";
import { FREE_CORRECTIONS, FREE_GRAMMAR_QUESTIONS, isPremium } from "@/lib/plans";
import { DeleteAccount, PasswordForm, PreferencesForm } from "./account-forms";

export default async function AccountPage({ searchParams }: PageProps<"/compte">) {
  const { dict, profile, repo, user, llengua } = await requireAppContext("/compte");
  const params = await searchParams;
  const a = dict.account;
  const premium = isPremium(profile);
  const grammarUsed = premium ? 0 : await repo.countGrammarAnswers(user.id);

  return (
    <div className="space-y-6">
      <PageTitle>{a.title}</PageTitle>
      {params.checkout === "success" ? <Notice tone="success">{dict.pricing.current}: {a.planPremium}</Notice> : null}

      <Card>
        <dl className="grid gap-4 sm:grid-cols-3">
          <div><dt className="text-sm text-slate-500">{a.email}</dt><dd className="font-medium break-all">{user.email ?? "—"}</dd></div>
          <div><dt className="text-sm text-slate-500">{a.plan}</dt><dd className="font-medium">{premium ? a.planPremium : a.planFree}</dd></div>
          {profile.subscription_status ? (
            <div><dt className="text-sm text-slate-500">{a.status}</dt><dd className="font-medium">{profile.subscription_status}</dd></div>
          ) : null}
        </dl>

        {!premium ? (
          <div className="mt-5 border-t border-slate-100 pt-4">
            <h2 className="font-semibold">{a.usage}</h2>
            <ul className="mt-2 space-y-1 text-sm text-slate-700">
              <li>{fmt(a.correctionsUsed, { used: Math.min(profile.free_corrections_used, FREE_CORRECTIONS), max: FREE_CORRECTIONS })}</li>
              <li>{fmt(a.grammarUsed, { used: Math.min(grammarUsed, FREE_GRAMMAR_QUESTIONS), max: FREE_GRAMMAR_QUESTIONS })}</li>
            </ul>
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
          {isStripeConfigured && profile.stripe_customer_id ? (
            <RedirectButton endpoint="/api/stripe/portal" label={a.portal} variant="secondary" errorLabel={dict.common.error} />
          ) : null}
          {!premium ? <ButtonLink href="/preus">{dict.pricing.subscribe}</ButtonLink> : null}
          {isDevPremiumEnabled ? (
            <DevPlanButton plan={premium ? "free" : "premium"} label={premium ? dict.pricing.devFree : dict.pricing.devPremium} />
          ) : null}
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 font-semibold">{a.preferences}</h2>
        <PreferencesForm dict={dict} variety={profile.variety} certifier={profile.certifier} uiLanguage={profile.ui_language} llengua={llengua} />
      </Card>

      {!isLocalMode ? (
        <Card>
          <h2 className="mb-2 font-semibold">{a.passwordTitle}</h2>
          <PasswordForm dict={dict} />
        </Card>
      ) : null}

      <Card className="border-red-200">
        <h2 className="mb-2 font-semibold text-red-800">{a.deleteTitle}</h2>
        <DeleteAccount dict={dict} />
      </Card>
    </div>
  );
}
