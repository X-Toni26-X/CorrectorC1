"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { postJson } from "@/components/client-actions";
import { buttonStyles, cx, Notice } from "@/components/ui";
import { CERTIFIERS, VARIETIES, VARIETY_CONFIG, type Variety } from "@/config/exams";
import type { Dictionary, UiLanguage } from "@/i18n";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function PreferencesForm({ dict, variety: v0, certifier: c0, uiLanguage: l0, llengua }: { dict: Dictionary; variety: Variety; certifier: string; uiLanguage: UiLanguage; llengua: string }) {
  const router = useRouter();
  const [variety, setVariety] = useState(v0);
  const [certifier, setCertifier] = useState(c0);
  const [uiLanguage, setUiLanguage] = useState(l0);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const certifiers = Object.values(CERTIFIERS).filter((c) => c.varieties.includes(variety));

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setStatus("saving");
        const res = await postJson("/api/profile", { variety, certifier, ui_language: uiLanguage });
        setStatus(res.ok ? "saved" : "error");
        if (res.ok) router.refresh();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm">
          <span className="mb-1 block font-medium">{dict.common.variety}</span>
          <select
            value={variety}
            onChange={(e) => {
              const nv = e.target.value as Variety;
              setVariety(nv);
              setCertifier(Object.values(CERTIFIERS).find((c) => c.varieties.includes(nv))!.id);
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
          >
            {VARIETIES.map((v) => <option key={v} value={v}>{VARIETY_CONFIG[v].label}</option>)}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">{dict.common.certifier}</span>
          <select value={certifier} onChange={(e) => setCertifier(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2">
            {certifiers.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">{dict.account.uiLanguage}</span>
          <select value={uiLanguage} onChange={(e) => setUiLanguage(e.target.value as UiLanguage)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2">
            <option value="ca">{dict.account.uiLanguageCa.replace("{llengua}", llengua)}</option>
            <option value="es">{dict.account.uiLanguageEs}</option>
          </select>
        </label>
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={status === "saving"} className={buttonStyles.primary}>{dict.common.save}</button>
        {status === "saved" ? <span className="text-sm text-emerald-700" role="status">{dict.common.saved}</span> : null}
        {status === "error" ? <span className="text-sm text-red-700" role="alert">{dict.common.error}</span> : null}
      </div>
    </form>
  );
}

export function DeleteAccount({ dict }: { dict: Dictionary }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-700">{dict.account.deleteText}</p>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">{dict.account.deleteConfirm}</span>
        <input value={confirm} onChange={(e) => setConfirm(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 sm:w-60" autoComplete="off" />
      </label>
      <button
        type="button"
        disabled={confirm !== "ESBORRA" || pending}
        className={cx(buttonStyles.danger)}
        onClick={async () => {
          setPending(true);
          const res = await postJson("/api/account/delete", { confirm });
          if (res.ok) {
            router.push("/");
            router.refresh();
            return;
          }
          setError(true);
          setPending(false);
        }}
      >
        {dict.account.deleteButton}
      </button>
      {error ? <Notice tone="error">{dict.common.error}</Notice> : null}
    </div>
  );
}

export function PasswordForm({ dict }: { dict: Dictionary }) {
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);
  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setStatus("saving");
        const { error } = await createSupabaseBrowserClient().auth.updateUser({ password });
        if (error) {
          setStatus("error");
          setMessage((error as { code?: string }).code === "weak_password" ? dict.login.weakPassword : dict.common.error);
          return;
        }
        setPassword("");
        setStatus("saved");
      }}
    >
      <p className="text-sm text-slate-700">{dict.account.passwordText}</p>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">{dict.account.passwordNew}</span>
        <input
          type="password"
          required
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 sm:w-72"
        />
      </label>
      <button type="submit" disabled={status === "saving"} className={cx(buttonStyles.secondary)}>{dict.account.passwordSave}</button>
      {status === "saved" ? <Notice tone="success">{dict.account.passwordSaved}</Notice> : null}
      {status === "error" ? <Notice tone="error">{message ?? dict.common.error}</Notice> : null}
    </form>
  );
}
