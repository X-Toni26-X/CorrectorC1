import type { Metadata, Viewport } from "next";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { fmt } from "@/i18n";
import { getOptionalAppContext } from "@/lib/auth";
import { isLocalMode, isMockAI, isWaitlistMode } from "@/lib/env";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const ctx = await getOptionalAppContext();
  return {
    title: fmt(ctx.dict.meta.title, { llengua: ctx.llengua }),
    description: ctx.dict.meta.description,
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1f6fd1",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const ctx = await getOptionalAppContext();
  return (
    <html lang={ctx.lang === "ca" && ctx.variety === "valencia" ? "ca-ES-valencia" : ctx.lang} className="h-full antialiased">
      <body className="flex min-h-full flex-col font-sans">
        {isMockAI || isLocalMode ? (
          <div className="bg-amber-100 px-4 py-1.5 text-center text-xs font-medium text-amber-900">
            {[isMockAI ? ctx.dict.common.mockBanner : null, isLocalMode ? ctx.dict.common.localBanner : null].filter(Boolean).join(" · ")}
          </div>
        ) : null}
        <SiteHeader dict={ctx.dict} lang={ctx.lang} llengua={ctx.llengua} loggedIn={Boolean(ctx.user)} admin={ctx.admin} beta={isWaitlistMode} />
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          {children}
        </main>
        <SiteFooter dict={ctx.dict} />
      </body>
    </html>
  );
}
