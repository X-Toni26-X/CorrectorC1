"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { UiLanguage } from "@/i18n";
import { buttonStyles, cx } from "./ui";

export async function postJson<T = unknown>(url: string, body?: unknown): Promise<{ ok: boolean; status: number; data: T & { error?: { code: string; message: string } } }> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let data: unknown = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }
  return { ok: res.ok, status: res.status, data: data as T & { error?: { code: string; message: string } } };
}

export function LanguageSwitcher({ current, labels }: { current: UiLanguage; labels: { ca: string; es: string; aria: string } }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const change = (lang: UiLanguage) => {
    if (lang === current) return;
    startTransition(async () => {
      await postJson("/api/profile", { ui_language: lang });
      router.refresh();
    });
  };
  return (
    <div role="group" aria-label={labels.aria} className="flex rounded-lg border border-slate-200 p-0.5 text-xs font-semibold">
      {(["ca", "es"] as const).map((lang) => (
        <button
          key={lang}
          type="button"
          disabled={pending}
          aria-pressed={current === lang}
          onClick={() => change(lang)}
          className={cx("rounded-md px-2 py-1", current === lang ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100")}
        >
          {labels[lang]}
        </button>
      ))}
    </div>
  );
}

export function LogoutButton({ label }: { label: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      disabled={pending}
      className="text-sm font-medium text-slate-600 hover:text-slate-900"
      onClick={async () => {
        setPending(true);
        await postJson("/api/auth/logout");
        router.push("/");
        router.refresh();
      }}
    >
      {label}
    </button>
  );
}

/** Botón que llama a una ruta que devuelve { url } y redirige (Checkout / Portal). */
export function RedirectButton({ endpoint, label, variant = "primary", errorLabel }: { endpoint: string; label: string; variant?: keyof typeof buttonStyles; errorLabel: string }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div>
      <button
        type="button"
        disabled={pending}
        className={cx(buttonStyles[variant], "w-full sm:w-auto")}
        onClick={async () => {
          setPending(true);
          setError(null);
          const res = await postJson<{ url?: string }>(endpoint);
          if (res.ok && res.data.url) {
            window.location.href = res.data.url;
            return;
          }
          setError(res.data.error?.message ?? errorLabel);
          setPending(false);
        }}
      >
        {pending ? "…" : label}
      </button>
      {error ? <p role="alert" className="mt-2 text-sm text-red-700">{error}</p> : null}
    </div>
  );
}

export function DevPlanButton({ plan, label }: { plan: "free" | "premium"; label: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      disabled={pending}
      className={cx(buttonStyles.secondary, "border-dashed")}
      onClick={async () => {
        setPending(true);
        await postJson("/api/dev/premium", { plan });
        setPending(false);
        router.refresh();
      }}
    >
      {label}
    </button>
  );
}
