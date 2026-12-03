import { ButtonLink, Notice, PageTitle } from "@/components/ui";
import { getOptionalAppContext } from "@/lib/auth";
import { isLocalMode } from "@/lib/env";

export default async function NotFound() {
  const ctx = await getOptionalAppContext();
  const { common } = ctx.dict;
  return (
    <div className="mx-auto max-w-xl py-12">
      <PageTitle subtitle={common.notFoundBody}>{common.notFoundTitle}</PageTitle>
      {isLocalMode ? (
        <div className="mb-6">
          <Notice tone="info">{common.notFoundDemo}</Notice>
        </div>
      ) : null}
      <ButtonLink href={ctx.user ? "/app" : "/"}>{ctx.user ? common.backToDashboard : common.appName}</ButtonLink>
    </div>
  );
}
