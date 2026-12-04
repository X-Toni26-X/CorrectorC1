import { NextResponse } from "next/server";
import { apiError, readJson, zodIssues } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { isWaitlistMode } from "@/lib/env";
import { rateLimit } from "@/lib/rate-limit";
import { waitlistRequestSchema } from "@/lib/schemas";

/** Apunta al usuario en la lista de espera de premium (o actualiza su comentario). */
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return apiError("unauthorized");
  const repo = await getRepo();
  const profile = await repo.getProfile(user.id);
  if (!profile) return apiError("unauthorized");
  const lang = profile.ui_language;

  if (!isWaitlistMode) return apiError("forbidden", lang);
  if (!rateLimit(`waitlist:${user.id}`, 5, 60_000).ok) return apiError("rate_limited", lang);

  const body = waitlistRequestSchema.safeParse(await readJson(request));
  if (!body.success) return apiError("invalid_input", lang, { issues: zodIssues(body.error) });

  await repo.joinWaitlist(user.id, user.email ?? profile.email ?? "", body.data.comment);
  return NextResponse.json({ ok: true });
}
