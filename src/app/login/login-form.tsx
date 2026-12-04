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
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup" | "link">("login");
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

  const translateError = (error: { status?: number; code?: string } | null) => {
    // Mensajes de Supabase (en inglés) traducidos a lo que el usuario puede hacer.
    const code = error?.code ?? "";
    if (error?.status === 429 || code.includes("rate_limit")) return dict.login.rateLimited;
    if (code === "invalid_credentials") return dict.login.invalidCredentials;
    if (code === "user_already_exists" || code === "email_exists") return dict.login.userExists;
    if (code === "weak_password") return dict.login.weakPassword;
    if (code === "email_address_invalid" || code === "validation_failed") return dict.login.invalidEmail;
    return mode === "link" ? dict.login.sendFailed : dict.common.error;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setErrorMessage(null);
    const supabase = createSupabaseBrowserClient();
    if (mode === "link") {
      const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } });
      if (error) {
        setStatus("error");
        setErrorMessage(translateError(error));
      } else setStatus("sent");
      return;
    }
    const { data, error } =
      mode === "signup"
        ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: redirectTo } })
        : await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setStatus("error");
      setErrorMessage(translateError(error));
      return;
    }
    if (!data.session) {
      // Si Supabase exigiera confirmar el correo, el alta queda pendiente del enlace.
      setStatus("sent");
      return;
    }
    router.push(next);
    router.refresh();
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
        <form onSubmit={submit} className="space-y-3">
          {mode !== "link" ? (
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 text-sm font-semibold" role="tablist">
              {(["login", "signup"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => { setMode(m); setStatus("idle"); setErrorMessage(null); }}
                  className={cx("rounded-lg px-3 py-2", mode === m ? "bg-white text-slate-900 shadow-sm" : "text-slate-600")}
                >
                  {m === "login" ? dict.login.tabLogin : dict.login.tabSignup}
                </button>
              ))}
            </div>
          ) : null}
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
          {mode !== "link" ? (
            <>
              <label htmlFor="password" className="block text-sm font-medium text-slate-800">{dict.login.passwordLabel}</label>
              <input
                id="password"
                type="password"
                required
                minLength={8}
                maxLength={72}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base"
              />
              {mode === "signup" ? <p className="text-xs text-slate-500">{dict.login.passwordHint}</p> : null}
            </>
          ) : null}
          <button type="submit" disabled={status === "sending"} className={cx(buttonStyles.primary, "w-full")}>
            {status === "sending" ? dict.common.loading : mode === "link" ? dict.login.sendLink : mode === "signup" ? dict.login.createAccount : dict.login.signIn}
          </button>
          <button
            type="button"
            onClick={() => { setMode(mode === "link" ? "login" : "link"); setStatus("idle"); setErrorMessage(null); }}
            className="w-full text-center text-sm text-brand-700 underline"
          >
            {mode === "link" ? dict.login.usePassword : dict.login.useLink}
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
