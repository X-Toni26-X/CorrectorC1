import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Variety } from "@/config/exams";
import { getDictionary, isUiLanguage, languageName, UI_LANG_COOKIE, VARIETY_COOKIE, type Dictionary, type UiLanguage } from "@/i18n";
import { getRepo, type Profile, type Repo } from "@/lib/db";
import { LOCAL_DEMO_USER } from "@/lib/db/local-repo";
import { isAdminEmail, isLocalMode, isLocalModeAllowed } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { varietySchema } from "@/lib/schemas";

export const DEMO_SESSION_COOKIE = "demo_session";

export interface SessionUser {
  id: string;
  email: string | null;
}

/** Usuario autenticado de la petición actual, o null. */
export const getSessionUser = cache(async function getSessionUser(): Promise<SessionUser | null> {
  if (isLocalMode) {
    if (!isLocalModeAllowed) return null;
    const store = await cookies();
    return store.get(DEMO_SESSION_COOKIE)?.value === "1" ? { ...LOCAL_DEMO_USER } : null;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return { id: data.user.id, email: data.user.email ?? null };
});

export function isAdmin(user: SessionUser | null): boolean {
  if (!user) return false;
  // En modo local el usuario de demostración es administrador para poder probar /admin.
  if (isLocalMode && user.id === LOCAL_DEMO_USER.id) return true;
  return isAdminEmail(user.email);
}

export interface UiContext {
  lang: UiLanguage;
  variety: Variety;
  dict: Dictionary;
  /** "valencià"/"català"/"valenciano"/"catalán" */
  llengua: string;
}

/** Idioma y variedad para visitantes sin sesión (cookies) o a partir del perfil. */
export async function getUiContext(profile?: Profile | null): Promise<UiContext> {
  let lang: UiLanguage = "ca";
  let variety: Variety = "valencia";
  if (profile) {
    lang = profile.ui_language;
    variety = profile.variety;
  } else {
    const store = await cookies();
    const cookieLang = store.get(UI_LANG_COOKIE)?.value;
    const cookieVariety = varietySchema.safeParse(store.get(VARIETY_COOKIE)?.value);
    if (isUiLanguage(cookieLang)) lang = cookieLang;
    if (cookieVariety.success) variety = cookieVariety.data;
  }
  return { lang, variety, dict: getDictionary(lang), llengua: languageName(variety, lang) };
}

export interface AppContext extends UiContext {
  user: SessionUser;
  profile: Profile;
  repo: Repo;
  admin: boolean;
}

/** Para páginas protegidas: redirige a /login si no hay sesión. */
export async function requireAppContext(nextPath = "/app"): Promise<AppContext> {
  const user = await getSessionUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  const repo = await getRepo();
  const profile = await repo.getProfile(user.id);
  if (!profile) redirect("/login");
  const ui = await getUiContext(profile);
  return { ...ui, user, profile, repo, admin: isAdmin(user) };
}

/** Para páginas públicas que muestran el estado de sesión si existe. */
export const getOptionalAppContext = cache(async function getOptionalAppContext(): Promise<UiContext & { user: SessionUser | null; profile: Profile | null; admin: boolean }> {
  const user = await getSessionUser();
  if (!user) return { ...(await getUiContext(null)), user: null, profile: null, admin: false };
  const repo = await getRepo();
  const profile = await repo.getProfile(user.id);
  return { ...(await getUiContext(profile)), user, profile, admin: isAdmin(user) };
});
