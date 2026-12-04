import { fmt, type Dictionary } from "@/i18n";
import { FREE_CORRECTIONS, FREE_GRAMMAR_QUESTIONS } from "@/lib/plans";
import { DevPlanButton, RedirectButton } from "./client-actions";
import { ButtonLink, Card, cx } from "./ui";
import { WaitlistForm } from "./waitlist-form";

export function PricingCards({
  dict,
  loggedIn,
  plan,
  stripeEnabled,
  devPremium,
  hasCustomer,
  waitlist = false,
  waitlistJoined = false,
}: {
  dict: Dictionary;
  loggedIn: boolean;
  plan: "free" | "premium" | null;
  stripeEnabled: boolean;
  devPremium: boolean;
  hasCustomer: boolean;
  /** Modo beta: no se cobra y premium muestra la lista de espera. */
  waitlist?: boolean;
  waitlistJoined?: boolean;
}) {
  const p = dict.pricing;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card className="flex flex-col">
        <h3 className="flex items-center gap-2 text-lg font-bold">
          {p.free}
          {waitlist ? <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">{p.beta}</span> : null}
        </h3>
        <p className="mt-2 text-4xl font-extrabold">{p.freePrice}</p>
        <ul className="mt-5 flex-1 space-y-2 text-sm text-slate-700">
          {p.freeFeatures.map((f) => (
            <li key={f} className="flex gap-2"><span aria-hidden className="text-emerald-600">✓</span>{fmt(f, { corrections: FREE_CORRECTIONS, questions: FREE_GRAMMAR_QUESTIONS })}</li>
          ))}
        </ul>
        <div className="mt-6">
          {plan === "free" ? (
            <p className="text-sm font-semibold text-slate-500">{p.current}</p>
          ) : !loggedIn ? (
            <ButtonLink href="/login" variant="secondary">{dict.landing.ctaPrimary}</ButtonLink>
          ) : null}
        </div>
      </Card>
      <Card className={cx("flex flex-col border-2 border-brand-600")}>
        <h3 className="flex items-center gap-2 text-lg font-bold text-brand-700">
          {p.premium}
          {waitlist ? <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">{p.comingSoon}</span> : null}
        </h3>
        <p className="mt-2 text-4xl font-extrabold">
          {p.premiumPrice}
          <span className="text-base font-semibold text-slate-500">{p.perMonth}</span>
        </p>
        <ul className="mt-5 flex-1 space-y-2 text-sm text-slate-700">
          {p.premiumFeatures.map((f) => (
            <li key={f} className="flex gap-2"><span aria-hidden className="text-emerald-600">✓</span>{f}</li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-slate-500">{p.vatNote}</p>
        {waitlist && plan !== "premium" ? (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-slate-700">{p.waitlistText}</p>
            {loggedIn ? <WaitlistForm dict={dict} joined={waitlistJoined} /> : <ButtonLink href="/login?next=/preus">{p.waitlistLogin}</ButtonLink>}
          </div>
        ) : (
        <div className="mt-4 flex flex-col gap-3">
          {!loggedIn ? (
            <ButtonLink href="/login?next=/preus">{p.subscribe}</ButtonLink>
          ) : plan === "premium" ? (
            <>
              <p className="text-sm font-semibold text-brand-700">{p.current}</p>
              {stripeEnabled && hasCustomer ? <RedirectButton endpoint="/api/stripe/portal" label={p.manage} variant="secondary" errorLabel={dict.common.error} /> : null}
              {devPremium ? <DevPlanButton plan="free" label={p.devFree} /> : null}
            </>
          ) : stripeEnabled ? (
            <RedirectButton endpoint="/api/stripe/checkout" label={p.subscribe} errorLabel={dict.common.error} />
          ) : devPremium ? (
            <DevPlanButton plan="premium" label={p.devPremium} />
          ) : (
            <p className="text-sm text-slate-500">{dict.errors.configMissing}</p>
          )}
        </div>
        )}
      </Card>
    </div>
  );
}

export function Paywall({
  dict,
  stripeEnabled,
  devPremium,
  waitlist = false,
  waitlistJoined = false,
}: {
  dict: Dictionary;
  stripeEnabled: boolean;
  devPremium: boolean;
  waitlist?: boolean;
  waitlistJoined?: boolean;
}) {
  if (waitlist) {
    return (
      <Card className="border-2 border-brand-600 bg-brand-50">
        <h2 className="text-xl font-bold text-slate-900">{dict.paywall.betaTitle}</h2>
        <p className="mt-2 text-slate-700">{dict.paywall.betaText}</p>
        <ul className="mt-4 space-y-1.5 text-sm text-slate-700">
          {dict.pricing.premiumFeatures.map((f) => (
            <li key={f} className="flex gap-2"><span aria-hidden className="text-emerald-600">✓</span>{f}</li>
          ))}
        </ul>
        <p className="mt-4 text-sm font-semibold text-slate-900">
          {dict.pricing.premiumPrice}
          {dict.pricing.perMonth} · <span className="font-normal text-slate-600">{dict.pricing.vatNote}</span>
        </p>
        <div className="mt-4 max-w-md">
          <WaitlistForm dict={dict} joined={waitlistJoined} />
        </div>
      </Card>
    );
  }
  return (
    <Card className="border-2 border-brand-600 bg-brand-50">
      <h2 className="text-xl font-bold text-slate-900">{dict.paywall.title}</h2>
      <p className="mt-2 text-slate-700">{dict.paywall.text}</p>
      <ul className="mt-4 space-y-1.5 text-sm text-slate-700">
        {dict.pricing.premiumFeatures.map((f) => (
          <li key={f} className="flex gap-2"><span aria-hidden className="text-emerald-600">✓</span>{f}</li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap gap-3">
        {stripeEnabled ? (
          <RedirectButton endpoint="/api/stripe/checkout" label={dict.paywall.cta} errorLabel={dict.common.error} />
        ) : devPremium ? (
          <DevPlanButton plan="premium" label={dict.pricing.devPremium} />
        ) : (
          <ButtonLink href="/preus">{dict.paywall.cta}</ButtonLink>
        )}
      </div>
    </Card>
  );
}
