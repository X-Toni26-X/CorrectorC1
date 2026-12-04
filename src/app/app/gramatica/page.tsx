import { Paywall } from "@/components/pricing-cards";
import { PageTitle } from "@/components/ui";
import { requireAppContext } from "@/lib/auth";
import { isDevPremiumEnabled, isStripeConfigured, isWaitlistMode } from "@/lib/env";
import { isOnWaitlist } from "@/lib/waitlist";
import { FREE_GRAMMAR_QUESTIONS, isPremium } from "@/lib/plans";
import { aggregateRecurringErrors } from "@/lib/recurring";
import { GrammarTrainer } from "./grammar-trainer";

export default async function GrammarPage({ searchParams }: PageProps<"/app/gramatica">) {
  const { dict, lang, profile, repo, user } = await requireAppContext("/app/gramatica");
  const params = await searchParams;
  const mode = params.mode === "recurring" || params.mode === "review" ? params.mode : null;

  const remaining = isPremium(profile) ? null : Math.max(0, FREE_GRAMMAR_QUESTIONS - (await repo.countGrammarAnswers(user.id)));
  const recurring = aggregateRecurringErrors(await repo.listSubmissions(user.id, 50), 10);
  const exhausted = remaining === 0;

  return (
    <div>
      <PageTitle subtitle={dict.grammar.intro}>{dict.grammar.title}</PageTitle>
      {exhausted ? <Paywall dict={dict} stripeEnabled={isStripeConfigured} devPremium={isDevPremiumEnabled} waitlist={isWaitlistMode} waitlistJoined={await isOnWaitlist(user.id)} /> : null}
      <GrammarTrainer dict={dict} lang={lang} initialMode={mode} remaining={remaining} hasRecurring={recurring.length > 0} exhausted={exhausted} />
    </div>
  );
}
