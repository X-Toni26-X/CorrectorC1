import { PageTitle } from "@/components/ui";
import { Paywall } from "@/components/pricing-cards";
import { requireAppContext } from "@/lib/auth";
import { isDevPremiumEnabled, isStripeConfigured, isWaitlistMode } from "@/lib/env";
import { isOnWaitlist } from "@/lib/waitlist";
import { FREE_CORRECTIONS, isPremium } from "@/lib/plans";
import { NewTaskForm } from "./new-task-form";

export default async function NewTaskPage() {
  const { dict, lang, profile, user } = await requireAppContext("/app/nova");
  const exhausted = !isPremium(profile) && profile.free_corrections_used >= FREE_CORRECTIONS;
  return (
    <div>
      <PageTitle subtitle={dict.newTask.intro}>{dict.newTask.title}</PageTitle>
      {exhausted ? (
        <Paywall dict={dict} stripeEnabled={isStripeConfigured} devPremium={isDevPremiumEnabled} waitlist={isWaitlistMode} waitlistJoined={await isOnWaitlist(user.id)} />
      ) : (
        <NewTaskForm dict={dict} lang={lang} defaultVariety={profile.variety} defaultCertifier={profile.certifier} />
      )}
    </div>
  );
}
