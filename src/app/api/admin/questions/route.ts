import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, readJson, zodIssues } from "@/lib/api";
import { getSessionUser, isAdmin } from "@/lib/auth";
import { getAdminRepo } from "@/lib/db";
import { adminQuestionUpdateSchema } from "@/lib/schemas";

async function requireAdmin() {
  const user = await getSessionUser();
  if (!user) return { error: apiError("unauthorized") };
  if (!isAdmin(user)) return { error: apiError("forbidden") };
  return { user };
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const parsed = adminQuestionUpdateSchema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("invalid_input", "ca", { issues: zodIssues(parsed.error) });
  const { id, ...patch } = parsed.data;
  if (patch.options.length > 0 && !patch.options.includes(patch.correct_answer)) {
    return apiError("invalid_input", "ca", { issues: [{ path: "correct_answer", message: "Ha de ser una de les opcions" }] });
  }
  if (patch.options.length === 1) {
    return apiError("invalid_input", "ca", { issues: [{ path: "options", message: "Calen almenys dues opcions" }] });
  }
  await getAdminRepo().adminUpdateQuestion(id, patch);
  return NextResponse.json({ ok: true });
}

const deleteSchema = z.object({ id: z.string().min(1).max(64) });

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const parsed = deleteSchema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("invalid_input");
  await getAdminRepo().adminDeleteQuestion(parsed.data.id);
  return NextResponse.json({ ok: true });
}
