"use client";

import { createBrowserClient } from "@supabase/ssr";

/** Cliente del navegador (solo clave anónima pública). Se usa para el inicio de sesión. */
export function createSupabaseBrowserClient() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}
