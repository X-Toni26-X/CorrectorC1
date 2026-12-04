import { ResultView } from "@/components/result-view";
import { CriteriaCards, ScoreHeader, StrengthsAndTips } from "@/components/grading-summary";
import { PricingCards } from "@/components/pricing-cards";
import { ButtonLink, Card } from "@/components/ui";
import { fmt } from "@/i18n";
import { mockGrading } from "@/lib/ai/mock";
import { MOCK_DEMO_STUDENT_TEXT } from "@/lib/ai/mock-data";
import { getOptionalAppContext } from "@/lib/auth";
import { detectBarbarisms } from "@/lib/barbarisms";
import { isDevPremiumEnabled, isStripeConfigured, isWaitlistMode } from "@/lib/env";
import { isOnWaitlist } from "@/lib/waitlist";
import { finalizeGrading } from "@/lib/grading";
import { FREE_CORRECTIONS } from "@/lib/plans";
import { countWords } from "@/lib/words";

export default async function LandingPage() {
  const ctx = await getOptionalAppContext();
  const { dict, lang, llengua } = ctx;
  const l = dict.landing;

  // Ejemplo de corrección generado en modo simulación (sin coste de IA).
  const wordCount = countWords(MOCK_DEMO_STUDENT_TEXT);
  const example = finalizeGrading(
    mockGrading({ text: MOCK_DEMO_STUDENT_TEXT, variety: "valencia", taskType: "carta_formal", uiLanguage: lang, wordCount, wordMin: 200, wordMax: 250 }),
    { wordCount, wordMin: 200, wordMax: 250 },
  );
  const auto = detectBarbarisms(MOCK_DEMO_STUDENT_TEXT, "valencia");

  return (
    <div className="space-y-20">
      <section className="pt-6 text-center sm:pt-12">
        <h1 className="mx-auto max-w-3xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          {fmt(l.headline, { llengua })}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">{l.subheadline}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href={ctx.user ? "/app/nova" : "/login"} className="px-6 py-3 text-base">{l.ctaPrimary}</ButtonLink>
          <ButtonLink href="#exemple" variant="secondary" className="px-6 py-3 text-base">{l.ctaSecondary}</ButtonLink>
        </div>
        <p className="mt-3 text-sm text-slate-500">{fmt(l.freeNote, { corrections: FREE_CORRECTIONS })}</p>
        <p className="mx-auto mt-6 max-w-xl rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700">
          {dict.common.independent}
        </p>
      </section>

      <section aria-labelledby="problema">
        <h2 id="problema" className="text-2xl font-bold">{l.problemTitle}</h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {l.problemPoints.map((p) => (
            <li key={p}><Card className="h-full text-slate-700">{p}</Card></li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="com-funciona">
        <h2 id="com-funciona" className="text-2xl font-bold">{l.howTitle}</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {l.howSteps.map((s, i) => (
            <li key={s.title}>
              <Card className="h-full">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 font-bold text-white">{i + 1}</span>
                <h3 className="mt-3 font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{s.text}</p>
              </Card>
            </li>
          ))}
        </ol>
      </section>

      <section id="exemple" aria-labelledby="exemple-titol" className="scroll-mt-8 space-y-6">
        <div>
          <h2 id="exemple-titol" className="text-2xl font-bold">{l.exampleTitle}</h2>
          <p className="mt-1 text-sm text-slate-500">{l.exampleNote}</p>
        </div>
        <ScoreHeader grading={example} dict={dict} />
        <p className="text-sm text-slate-500">{dict.result.disclaimer}</p>
        <CriteriaCards grading={example} lang={lang} />
        <StrengthsAndTips grading={example} dict={dict} />
        <Card>
          <ResultView
            text={MOCK_DEMO_STUDENT_TEXT}
            improved={example.improved_version}
            errors={example.errors}
            auto={auto.map((a) => ({ start: a.start, end: a.end, suggestion: a.suggestion }))}
            dict={{ result: dict.result, errorTypes: dict.errorTypes }}
          />
        </Card>
      </section>

      <section aria-labelledby="preus">
        <h2 id="preus" className="mb-6 text-2xl font-bold">{l.pricingTitle}</h2>
        <PricingCards
          dict={dict}
          loggedIn={Boolean(ctx.user)}
          plan={ctx.profile?.plan ?? null}
          stripeEnabled={isStripeConfigured}
          devPremium={isDevPremiumEnabled}
          hasCustomer={Boolean(ctx.profile?.stripe_customer_id)}
          waitlist={isWaitlistMode}
          waitlistJoined={await isOnWaitlist(ctx.user?.id)}
        />
      </section>

      <section aria-labelledby="faq">
        <h2 id="faq" className="text-2xl font-bold">{l.faqTitle}</h2>
        <div className="mt-6 space-y-3">
          {l.faq.map((item) => (
            <details key={item.q} className="group rounded-xl border border-slate-200 bg-white p-4">
              <summary className="cursor-pointer font-semibold text-slate-900">{item.q}</summary>
              <p className="mt-2 text-slate-700">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
