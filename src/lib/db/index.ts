import "server-only";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { LocalRepo } from "./local-repo";
import { SupabaseRepo } from "./supabase-repo";
import type { Repo } from "./types";

export type * from "./types";

/** Repositorio para la petición actual (usa la sesión del usuario si existe). */
export async function getRepo(): Promise<Repo> {
  if (!isSupabaseConfigured) return new LocalRepo();
  return new SupabaseRepo(await createSupabaseServerClient(), createSupabaseAdminClient());
}

/** Repositorio sin sesión de usuario (webhooks, tareas de servidor). */
export function getAdminRepo(): Repo {
  if (!isSupabaseConfigured) return new LocalRepo();
  return new SupabaseRepo(null, createSupabaseAdminClient());
}
