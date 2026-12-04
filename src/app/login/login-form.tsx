"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { postJson } from "@/components/client-actions";
import { buttonStyles, cx, Notice } from "@/components/ui";
import type { Dictionary } from "@/i18n";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function LoginForm({ dict, localMode, next, siteUrl, googleEnabled }: { dict: Dictionary; localMode: boolean; next: string; siteUrl: string; googleEnabled: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const redirectTo = `${siteUrl}/auth/callback?next=${encodeURIComponent(next)}`;

  if (localMode) {
    return (
      <div className="space-y-4">
        <Notice tone="warning">{dict.login.demoNote}</Notice>
        <button
          type="button"
          className={cx(buttonStyles.primary, "w-full")}
          onClick={async () => {
            const res = await postJson("/api/auth/demo");
            if (res.ok) {
              router.push(next);
              router.refresh();
            } else setStatus("error");
          }}
        >
          {dict.login.demo}
        </button>
        {status === "error" ? <Notice tone="error">{dict.common.error}</Notice> : null}
      </div>
    );
  }

  const sendMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setErrorMessage(null);
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } });
    if (error) {
      setStatus("error");
      // Mensajes de Supabase (en inglés) traducidos a lo que el usuario puede hacer.
      const code = (error as { code?: string }).code ?? "";
      if (error.status === 429 || code.includes("rate_limit")) setErrorMessage(dict.login.rateLimited);
      else if (code === "email_address_invalid" || code === "validation_failed") setErrorMessage(dict.login.invalidEmail);
      else setErrorMessage(dict.login.sendFailed);
    } else setStatus("sent");
  };

  const signInWithGoogle = async () => {
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
    if (error) {
      setStatus("error");
      setErrorMessage(dict.login.sendFailed);
    }
  };

  return (
    <div className="space-y-5">
      {status === "sent" ? (
        <Notice tone="success">{dict.login.linkSent}</Notice>
      ) : (
        <form onSubmit={sendMagicLink} className="space-y-3">
          <label htmlFor="email" className="block text-sm font-medium text-slate-800">{dict.login.emailLabel}</label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={dict.login.emailPlaceholder}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base"
          />
          <button type="submit" disabled={status === "sending"} className={cx(buttonStyles.primary, "w-full")}>
            {status === "sending" ? dict.common.loading : dict.login.sendLink}
          </button>
        </form>
      )}
      {googleEnabled ? (
        <>
          <div className="flex items-center gap-3 text-xs uppercase text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />
            {dict.login.or}
            <span className="h-px flex-1 bg-slate-200" />
          </div>
          <button type="button" onClick={signInWithGoogle} className={cx(buttonStyles.secondary, "w-full")}>
            {dict.login.google}
          </button>
        </>
      ) : null}
      {status === "error" ? <Notice tone="error">{errorMessage ?? dict.common.error}</Notice> : null}
    </div>
  );
}
