import { PricingCards } from "@/components/pricing-cards";
import { Notice, PageTitle } from "@/components/ui";
import { getOptionalAppContext } from "@/lib/auth";
import { isDevPremiumEnabled, isStripeConfigured, isWaitlistMode } from "@/lib/env";
import { isOnWaitlist } from "@/lib/waitlist";

export default async function PricingPage({ searchParams }: PageProps<"/preus">) {
  const ctx = await getOptionalAppContext();
  const params = await searchParams;
  return (
    <div>
      <PageTitle>{ctx.dict.pricing.title}</PageTitle>
      {params.checkout === "cancelled" ? <div className="mb-6"><Notice tone="warning">{ctx.dict.common.cancel}</Notice></div> : null}
      <PricingCards
        dict={ctx.dict}
        loggedIn={Boolean(ctx.user)}
        plan={ctx.profile?.plan ?? null}
        stripeEnabled={isStripeConfigured}
        devPremium={isDevPremiumEnabled}
        hasCustomer={Boolean(ctx.profile?.stripe_customer_id)}
        waitlist={isWaitlistMode}
        waitlistJoined={await isOnWaitlist(ctx.user?.id)}
      />
    </div>
  );
}
