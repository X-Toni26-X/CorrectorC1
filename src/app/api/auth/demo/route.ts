import { NextResponse } from "next/server";
import { DEMO_SESSION_COOKIE } from "@/lib/auth";
import { isLocalModeAllowed } from "@/lib/env";

/** Inicio de sesión del usuario de demostración (solo en modo local, sin Supabase). */
export async function POST() {
  if (!isLocalModeAllowed) return NextResponse.json({ error: { code: "forbidden" } }, { status: 403 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(DEMO_SESSION_COOKIE, "1", { path: "/", httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30 });
  return response;
}
