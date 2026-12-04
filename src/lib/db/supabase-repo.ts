import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  BillingPatch,
  GrammarQuestionRow,
  NewGrammarQuestion,
  NewSubmission,
  NewTask,
  PreferencesPatch,
  Profile,
  Repo,
  SubmissionRow,
  SubmissionWithTask,
  TaskRow,
  WaitlistRow,
} from "./types";

const TASK_SUMMARY = "id, task_type, instructions, variety, certifier, word_min, word_max";

function check<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(`Supabase: ${result.error.message}`);
  return result.data;
}

function toSubmission(row: Record<string, unknown>): SubmissionRow {
  return { ...(row as unknown as SubmissionRow), overall_score: Number(row.overall_score) };
}

/**
 * Implementación con Supabase.
 * - `db`: cliente con la sesión del usuario (RLS) para sus propios datos; si no hay
 *   sesión (webhook), se usa el cliente admin.
 * - `admin`: service role, para operaciones privilegiadas (plan, contador,
 *   preguntas de gramática, borrado de cuenta).
 */
export class SupabaseRepo implements Repo {
  private db: SupabaseClient;

  constructor(
    userClient: SupabaseClient | null,
    private admin: SupabaseClient,
  ) {
    this.db = userClient ?? admin;
  }

  async getProfile(userId: string) {
    const data = check(await this.db.from("profiles").select("*").eq("id", userId).maybeSingle());
    if (data) return data as Profile;
    // Por si el trigger no llegó a ejecutarse (usuarios creados antes de la migración).
    const { data: authUser } = await this.admin.auth.admin.getUserById(userId);
    const inserted = check(
      await this.admin
        .from("profiles")
        .upsert({ id: userId, email: authUser?.user?.email ?? null }, { onConflict: "id" })
        .select("*")
        .single(),
    );
    return inserted as Profile;
  }

  async updatePreferences(userId: string, patch: PreferencesPatch) {
    check(await this.db.from("profiles").update(patch).eq("id", userId));
  }

  async incrementFreeCorrections(userId: string) {
    const { error } = await this.admin.rpc("increment_free_corrections", { p_user_id: userId });
    if (error) throw new Error(`Supabase: ${error.message}`);
  }

  async updateBilling(userId: string, patch: BillingPatch) {
    check(await this.admin.from("profiles").update(patch).eq("id", userId));
  }

  async findProfileByStripeCustomer(customerId: string) {
    const data = check(await this.admin.from("profiles").select("*").eq("stripe_customer_id", customerId).maybeSingle());
    return (data as Profile | null) ?? null;
  }

  async createTask(task: NewTask) {
    return check(await this.db.from("tasks").insert(task).select("*").single()) as TaskRow;
  }

  async getTask(userId: string, taskId: string) {
    const data = check(await this.db.from("tasks").select("*").eq("id", taskId).eq("user_id", userId).maybeSingle());
    return (data as TaskRow | null) ?? null;
  }

  async createSubmission(submission: NewSubmission) {
    return toSubmission(check(await this.db.from("submissions").insert(submission).select("*").single()) as Record<string, unknown>);
  }

  async getSubmission(userId: string, submissionId: string) {
    const data = check(
      await this.db
        .from("submissions")
        .select(`*, task:tasks(${TASK_SUMMARY})`)
        .eq("id", submissionId)
        .eq("user_id", userId)
        .maybeSingle(),
    );
    if (!data) return null;
    return { ...toSubmission(data), task: (data as { task: SubmissionWithTask["task"] }).task };
  }

  async listSubmissions(userId: string, limit = 100) {
    const data = check(
      await this.db
        .from("submissions")
        .select(`*, task:tasks(${TASK_SUMMARY})`)
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(limit),
    ) as Array<Record<string, unknown>>;
    return data.map((row) => ({ ...toSubmission(row), task: row.task as SubmissionWithTask["task"] }));
  }

  async listSubmissionsForTask(userId: string, taskId: string) {
    const data = check(
      await this.db
        .from("submissions")
        .select("*")
        .eq("user_id", userId)
        .eq("task_id", taskId)
        .order("created_at", { ascending: false }),
    ) as Array<Record<string, unknown>>;
    return data.map(toSubmission);
  }

  async countSubmissionsSince(userId: string, sinceIso: string) {
    const { count, error } = await this.db
      .from("submissions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", sinceIso);
    if (error) throw new Error(`Supabase: ${error.message}`);
    return count ?? 0;
  }

  async countGrammarAnswers(userId: string) {
    const { count, error } = await this.db
      .from("grammar_answers")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId);
    if (error) throw new Error(`Supabase: ${error.message}`);
    return count ?? 0;
  }

  async listApprovedQuestions(variety: GrammarQuestionRow["variety"], topic: GrammarQuestionRow["topic"] | null, limit: number, excludeIds: string[]) {
    let query = this.admin.from("grammar_questions").select("*").eq("status", "approved").eq("variety", variety);
    if (topic) query = query.eq("topic", topic);
    if (excludeIds.length > 0) query = query.not("id", "in", `(${excludeIds.join(",")})`);
    // Se piden más de las necesarias y se barajan para variar los tests.
    const data = check(await query.order("created_at", { ascending: false }).limit(limit * 4)) as GrammarQuestionRow[];
    return data.sort(() => Math.random() - 0.5).slice(0, limit);
  }

  async insertQuestions(questions: NewGrammarQuestion[]) {
    if (questions.length === 0) return [];
    return check(await this.admin.from("grammar_questions").insert(questions).select("*")) as GrammarQuestionRow[];
  }

  async getQuestionsByIds(ids: string[]) {
    if (ids.length === 0) return [];
    return check(await this.admin.from("grammar_questions").select("*").in("id", ids)) as GrammarQuestionRow[];
  }

  async listAnsweredQuestionIds(userId: string) {
    const data = check(
      await this.db.from("grammar_answers").select("question_id").eq("user_id", userId).limit(5000),
    ) as Array<{ question_id: string }>;
    return [...new Set(data.map((d) => d.question_id))];
  }

  async listWrongQuestionIds(userId: string, limit: number) {
    const data = check(
      await this.db
        .from("grammar_answers")
        .select("question_id, is_correct, answered_at")
        .eq("user_id", userId)
        .order("answered_at", { ascending: false })
        .limit(2000),
    ) as Array<{ question_id: string; is_correct: boolean }>;
    const seen = new Set<string>();
    const wrong: string[] = [];
    for (const a of data) {
      if (seen.has(a.question_id)) continue;
      seen.add(a.question_id);
      if (!a.is_correct) wrong.push(a.question_id);
      if (wrong.length >= limit) break;
    }
    return wrong;
  }

  async insertAnswers(userId: string, answers: Array<{ question_id: string; is_correct: boolean }>) {
    check(await this.db.from("grammar_answers").insert(answers.map((a) => ({ ...a, user_id: userId }))));
  }

  async adminListQuestions(status: "pending" | "approved", limit: number) {
    return check(
      await this.admin
        .from("grammar_questions")
        .select("*")
        .eq("status", status)
        .order("created_at", { ascending: false })
        .limit(limit),
    ) as GrammarQuestionRow[];
  }

  async adminUpdateQuestion(id: string, patch: Partial<Omit<GrammarQuestionRow, "id" | "created_at">>) {
    check(await this.admin.from("grammar_questions").update(patch).eq("id", id));
  }

  async adminDeleteQuestion(id: string) {
    check(await this.admin.from("grammar_questions").delete().eq("id", id));
  }

  async getWaitlistEntry(userId: string) {
    return check(await this.db.from("waitlist").select("*").eq("user_id", userId).maybeSingle()) as WaitlistRow | null;
  }

  async joinWaitlist(userId: string, email: string, comment: string | null) {
    // Cliente admin: el userId viene de la sesión verificada en el servidor.
    const existing = check(await this.admin.from("waitlist").select("user_id").eq("user_id", userId).maybeSingle());
    if (existing) {
      if (comment) check(await this.admin.from("waitlist").update({ comment }).eq("user_id", userId));
    } else {
      check(await this.admin.from("waitlist").insert({ user_id: userId, email, comment }));
    }
  }

  async adminListWaitlist(limit: number) {
    return check(
      await this.admin.from("waitlist").select("*").order("created_at", { ascending: false }).limit(limit),
    ) as WaitlistRow[];
  }

  async adminCountWaitlist() {
    const { count, error } = await this.admin.from("waitlist").select("user_id", { count: "exact", head: true });
    if (error) throw new Error(`Supabase: ${error.message}`);
    return count ?? 0;
  }

  async deleteUserData(userId: string) {
    // Borrar el usuario de auth.users elimina en cascada perfil, tareas,
    // correcciones y respuestas (ON DELETE CASCADE).
    const { error } = await this.admin.auth.admin.deleteUser(userId);
    if (error) throw new Error(`Supabase: ${error.message}`);
  }
}
