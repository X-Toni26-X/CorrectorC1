import { NextResponse } from "next/server";
import { z } from "zod";
import { certifiersForVariety } from "@/config/exams";
import { UI_LANG_COOKIE, VARIETY_COOKIE } from "@/i18n";
import { apiError, readJson, zodIssues } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { profileUpdateSchema, uiLanguageSchema, varietySchema } from "@/lib/schemas";

const COOKIE_OPTIONS = { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" as const, httpOnly: false };

const partialSchema = z.object({
  variety: varietySchema.optional(),
  certifier: z.string().optional(),
  ui_language: uiLanguageSchema.optional(),
});

/**
 * Actualiza preferencias (variedad, certificadora, idioma). Para visitantes
 * sin sesión solo guarda cookies; con sesión, también el perfil.
 */
export async function POST(request: Request) {
  const body = partialSchema.safeParse(await readJson(request));
  if (!body.success) return apiError("invalid_input", "ca", { issues: zodIssues(body.error) });

  const user = await getSessionUser();
  const response = NextResponse.json({ ok: true });

  if (user) {
    const repo = await getRepo();
    const profile = await repo.getProfile(user.id);
    if (!profile) return apiError("unauthorized");
    const variety = body.data.variety ?? profile.variety;
    const defaultCertifier = variety === profile.variety ? profile.certifier : certifiersForVariety(variety)[0].id;
    const merged = profileUpdateSchema.safeParse({
      variety,
      certifier: body.data.certifier ?? defaultCertifier,
      ui_language: body.data.ui_language ?? profile.ui_language,
    });
    if (!merged.success) return apiError("invalid_input", profile.ui_language, { issues: zodIssues(merged.error) });
    await repo.updatePreferences(user.id, merged.data);
  }

  if (body.data.ui_language) response.cookies.set(UI_LANG_COOKIE, body.data.ui_language, COOKIE_OPTIONS);
  if (body.data.variety) response.cookies.set(VARIETY_COOKIE, body.data.variety, COOKIE_OPTIONS);
  return response;
}
