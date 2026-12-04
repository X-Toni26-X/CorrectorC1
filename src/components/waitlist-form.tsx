"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import type { Dictionary } from "@/i18n";
import { postJson } from "./client-actions";
import { buttonStyles, cx, Notice } from "./ui";

/** Alta en la lista de espera de premium, con comentario opcional. */
export function WaitlistForm({ dict, joined }: { dict: Dictionary; joined: boolean }) {
  const router = useRouter();
  const p = dict.pricing;
  const id = useId();
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "joined" | "thanks" | "error">(joined ? "joined" : "idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const wasJoined = status === "joined";
    setStatus("sending");
    setError(null);
    const res = await postJson("/api/waitlist", { comment });
    if (res.ok) {
      setStatus(wasJoined ? "thanks" : "joined");
      setComment("");
      router.refresh();
    } else {
      setStatus(wasJoined ? "joined" : "error");
      setError(res.data.error?.message ?? dict.common.error);
    }
  };

  const isJoined = status === "joined" || status === "thanks";

  return (
    <form onSubmit={submit} className="space-y-3">
      {isJoined ? <Notice tone="success">{p.waitlistJoined}</Notice> : null}
      {status === "thanks" ? <p className="text-sm text-emerald-700">{p.waitlistThanks}</p> : null}
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {p.waitlistCommentLabel}
      </label>
      <textarea
        id={id}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        maxLength={1000}
        rows={3}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
      <button
        type="submit"
        disabled={status === "sending" || (isJoined && comment.trim().length === 0)}
        className={cx(isJoined ? buttonStyles.secondary : buttonStyles.primary, "w-full disabled:opacity-60")}
      >
        {isJoined ? p.waitlistSendComment : p.waitlistCta}
      </button>
      {error ? <Notice tone="error">{error}</Notice> : null}
    </form>
  );
}
