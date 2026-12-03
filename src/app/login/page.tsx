import Link from "next/link";
import { redirect } from "next/navigation";
import { Card, Notice } from "@/components/ui";
import { getOptionalAppContext } from "@/lib/auth";
import { env, isGoogleAuthEnabled, isLocalMode, isLocalModeAllowed } from "@/lib/env";
import { LoginForm } from "./login-form";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const ctx = await getOptionalAppContext();
  const params = await searchParams;
  const nextRaw = typeof params.next === "string" ? params.next : "/app";
  const next = nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : "/app";
  if (ctx.user) redirect(next);

  return (
    <div className="mx-auto max-w-md">
      <Card>
        <h1 className="mb-6 text-2xl font-bold">{ctx.dict.login.title}</h1>
        {params.error ? <div className="mb-4"><Notice tone="error">{ctx.dict.login.errorCallback}</Notice></div> : null}
        {isLocalMode && !isLocalModeAllowed ? (
          <Notice tone="error">{ctx.dict.errors.configMissing}</Notice>
        ) : (
          <LoginForm dict={ctx.dict} localMode={isLocalMode} next={next} siteUrl={env.siteUrl} googleEnabled={isGoogleAuthEnabled} />
        )}
        <p className="mt-6 text-xs text-slate-500">
          {ctx.dict.login.terms}{" "}
          <Link href="/termes" className="underline">{ctx.dict.footer.terms}</Link> ·{" "}
          <Link href="/privacitat" className="underline">{ctx.dict.footer.privacy}</Link>
        </p>
      </Card>
    </div>
  );
}
