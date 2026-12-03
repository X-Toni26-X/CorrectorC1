import type { Dictionary } from "@/i18n";
import { DevPlanButton, RedirectButton } from "./client-actions";
import { ButtonLink, Card, cx } from "./ui";

export function PricingCards({
  dict,
  loggedIn,
  plan,
  stripeEnabled,
  devPremium,
  hasCustomer,
}: {
  dict: Dictionary;
  loggedIn: boolean;
  plan: "free" | "premium" | null;
  stripeEnabled: boolean;
  devPremium: boolean;
  hasCustomer: boolean;
}) {
  const p = dict.pricing;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card className="flex flex-col">
        <h3 className="text-lg font-bold">{p.free}</h3>
        <p className="mt-2 text-4xl font-extrabold">{p.freePrice}</p>
        <ul className="mt-5 flex-1 space-y-2 text-sm text-slate-700">
          {p.freeFeatures.map((f) => (
            <li key={f} className="flex gap-2"><span aria-hidden className="text-emerald-600">✓</span>{f}</li>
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
        <h3 className="text-lg font-bold text-brand-700">{p.premium}</h3>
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
      </Card>
    </div>
  );
}

export function Paywall({ dict, stripeEnabled, devPremium }: { dict: Dictionary; stripeEnabled: boolean; devPremium: boolean }) {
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
