import "server-only";
import { NextResponse } from "next/server";
import type { ZodError } from "zod";
import { getDictionary, type UiLanguage } from "@/i18n";

export type ApiErrorCode =
  | "unauthorized"
  | "forbidden"
  | "rate_limited"
  | "invalid_input"
  | "not_found"
  | "payment_required"
  | "daily_limit"
  | "ai_failed"
  | "config_missing"
  | "server_error";

export function apiError(code: ApiErrorCode, lang: UiLanguage = "ca", extra: Record<string, unknown> = {}) {
  const d = getDictionary(lang);
  const map: Record<ApiErrorCode, [number, string]> = {
    unauthorized: [401, d.errors.unauthorized],
    forbidden: [403, d.admin.forbidden],
    rate_limited: [429, d.errors.rateLimited],
    invalid_input: [400, d.errors.invalidInput],
    not_found: [404, d.errors.notFound],
    payment_required: [402, d.errors.paymentRequired],
    daily_limit: [429, d.paywall.dailyLimit],
    ai_failed: [502, d.errors.aiFailed],
    config_missing: [503, d.errors.configMissing],
    server_error: [500, d.common.error],
  };
  const [status, message] = map[code];
  return NextResponse.json({ error: { code, message, ...extra } }, { status });
}

export function zodIssues(error: ZodError) {
  return error.issues.slice(0, 5).map((i) => ({ path: i.path.join("."), message: i.message }));
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
