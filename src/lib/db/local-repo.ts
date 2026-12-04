import "server-only";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { GRAMMAR_TOPICS } from "@/config/exams";
import { MOCK_GRAMMAR_QUESTIONS } from "@/lib/ai/mock-data";
import type {
  BillingPatch,
  GrammarAnswerRow,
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

/**
 * Almacén local en un archivo JSON para el modo simulación sin Supabase.
 * Solo para desarrollo: no es concurrente ni apto para producción.
 */

export const LOCAL_DEMO_USER = {
  id: "00000000-0000-4000-8000-000000000001",
  email: "demo@correctorc1.local",
};

interface LocalDb {
  profiles: Profile[];
  tasks: TaskRow[];
  submissions: SubmissionRow[];
  grammar_questions: GrammarQuestionRow[];
  grammar_answers: GrammarAnswerRow[];
  waitlist?: WaitlistRow[];
}

// En Vercel solo se puede escribir en el directorio temporal (datos efímeros).
const DB_DIR = process.env.VERCEL ? path.join(os.tmpdir(), "correctorc1") : path.join(process.cwd(), ".data");
const DB_FILE = path.join(DB_DIR, "local-db.json");

function seed(): LocalDb {
  const now = new Date().toISOString();
  return {
    profiles: [],
    tasks: [],
    submissions: [],
    grammar_questions: GRAMMAR_TOPICS.flatMap((topic) =>
      MOCK_GRAMMAR_QUESTIONS[topic].map((q) => ({
        id: randomUUID(),
        variety: "valencia" as const,
        topic,
        question: q.question,
        options: q.options,
        correct_answer: q.correct_answer,
        explanation: q.explanation,
        status: "approved" as const,
        created_at: now,
      })),
    ),
    grammar_answers: [],
    waitlist: [],
  };
}

function load(): LocalDb {
  try {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(raw) as LocalDb;
  } catch {
    const db = seed();
    save(db);
    return db;
  }
}

function save(db: LocalDb): void {
  fs.mkdirSync(DB_DIR, { recursive: true });
  const tmp = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, DB_FILE);
}

function mutate<T>(fn: (db: LocalDb) => T): T {
  const db = load();
  const result = fn(db);
  save(db);
  return result;
}

function ensureProfile(db: LocalDb, userId: string): Profile {
  let profile = db.profiles.find((p) => p.id === userId);
  if (!profile) {
    profile = {
      id: userId,
      email: userId === LOCAL_DEMO_USER.id ? LOCAL_DEMO_USER.email : null,
      variety: "valencia",
      certifier: "jqcv",
      ui_language: "ca",
      plan: "free",
      stripe_customer_id: null,
      stripe_subscription_id: null,
      subscription_status: null,
      free_corrections_used: 0,
      created_at: new Date().toISOString(),
    };
    db.profiles.push(profile);
  }
  return profile;
}

function withTask(db: LocalDb, s: SubmissionRow): SubmissionWithTask | null {
  const t = db.tasks.find((task) => task.id === s.task_id);
  if (!t) return null;
  return {
    ...s,
    task: {
      id: t.id,
      task_type: t.task_type,
      instructions: t.instructions,
      variety: t.variety,
      certifier: t.certifier,
      word_min: t.word_min,
      word_max: t.word_max,
    },
  };
}

export class LocalRepo implements Repo {
  async getProfile(userId: string) {
    return mutate((db) => ensureProfile(db, userId));
  }

  async updatePreferences(userId: string, patch: PreferencesPatch) {
    mutate((db) => Object.assign(ensureProfile(db, userId), patch));
  }

  async incrementFreeCorrections(userId: string) {
    mutate((db) => {
      ensureProfile(db, userId).free_corrections_used += 1;
    });
  }

  async updateBilling(userId: string, patch: BillingPatch) {
    mutate((db) => Object.assign(ensureProfile(db, userId), patch));
  }

  async findProfileByStripeCustomer(customerId: string) {
    return load().profiles.find((p) => p.stripe_customer_id === customerId) ?? null;
  }

  async createTask(task: NewTask) {
    return mutate((db) => {
      const row: TaskRow = { ...task, id: randomUUID(), created_at: new Date().toISOString() };
      db.tasks.push(row);
      return row;
    });
  }

  async getTask(userId: string, taskId: string) {
    return load().tasks.find((t) => t.id === taskId && t.user_id === userId) ?? null;
  }

  async createSubmission(submission: NewSubmission) {
    return mutate((db) => {
      const row: SubmissionRow = { ...submission, id: randomUUID(), created_at: new Date().toISOString() };
      db.submissions.push(row);
      return row;
    });
  }

  async getSubmission(userId: string, submissionId: string) {
    const db = load();
    const s = db.submissions.find((x) => x.id === submissionId && x.user_id === userId);
    return s ? withTask(db, s) : null;
  }

  async listSubmissions(userId: string, limit = 100) {
    const db = load();
    return db.submissions
      .filter((s) => s.user_id === userId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, limit)
      .map((s) => withTask(db, s))
      .filter((s): s is SubmissionWithTask => s !== null);
  }

  async listSubmissionsForTask(userId: string, taskId: string) {
    return load()
      .submissions.filter((s) => s.user_id === userId && s.task_id === taskId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  async countSubmissionsSince(userId: string, sinceIso: string) {
    return load().submissions.filter((s) => s.user_id === userId && s.created_at >= sinceIso).length;
  }

  async countGrammarAnswers(userId: string) {
    return load().grammar_answers.filter((a) => a.user_id === userId).length;
  }

  async listApprovedQuestions(variety: GrammarQuestionRow["variety"], topic: GrammarQuestionRow["topic"] | null, limit: number, excludeIds: string[]) {
    const exclude = new Set(excludeIds);
    return load()
      .grammar_questions.filter(
        (q) => q.status === "approved" && q.variety === variety && (!topic || q.topic === topic) && !exclude.has(q.id),
      )
      .sort(() => Math.random() - 0.5)
      .slice(0, limit);
  }

  async insertQuestions(questions: NewGrammarQuestion[]) {
    return mutate((db) => {
      const now = new Date().toISOString();
      const rows = questions.map((q) => ({ ...q, id: randomUUID(), created_at: now }));
      db.grammar_questions.push(...rows);
      return rows;
    });
  }

  async getQuestionsByIds(ids: string[]) {
    const set = new Set(ids);
    return load().grammar_questions.filter((q) => set.has(q.id));
  }

  async listAnsweredQuestionIds(userId: string) {
    return [...new Set(load().grammar_answers.filter((a) => a.user_id === userId).map((a) => a.question_id))];
  }

  async listWrongQuestionIds(userId: string, limit: number) {
    const latest = new Map<string, GrammarAnswerRow>();
    for (const a of load().grammar_answers.filter((x) => x.user_id === userId)) {
      const prev = latest.get(a.question_id);
      if (!prev || a.answered_at > prev.answered_at) latest.set(a.question_id, a);
    }
    return [...latest.values()]
      .filter((a) => !a.is_correct)
      .sort((a, b) => b.answered_at.localeCompare(a.answered_at))
      .slice(0, limit)
      .map((a) => a.question_id);
  }

  async insertAnswers(userId: string, answers: Array<{ question_id: string; is_correct: boolean }>) {
    mutate((db) => {
      const now = new Date().toISOString();
      db.grammar_answers.push(...answers.map((a) => ({ ...a, id: randomUUID(), user_id: userId, answered_at: now })));
    });
  }

  async adminListQuestions(status: "pending" | "approved", limit: number) {
    return load()
      .grammar_questions.filter((q) => q.status === status)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, limit);
  }

  async adminUpdateQuestion(id: string, patch: Partial<Omit<GrammarQuestionRow, "id" | "created_at">>) {
    mutate((db) => {
      const q = db.grammar_questions.find((x) => x.id === id);
      if (q) Object.assign(q, patch);
    });
  }

  async adminDeleteQuestion(id: string) {
    mutate((db) => {
      db.grammar_questions = db.grammar_questions.filter((q) => q.id !== id);
      db.grammar_answers = db.grammar_answers.filter((a) => a.question_id !== id);
    });
  }

  async getWaitlistEntry(userId: string) {
    return load().waitlist?.find((w) => w.user_id === userId) ?? null;
  }

  async joinWaitlist(userId: string, email: string, comment: string | null) {
    mutate((db) => {
      db.waitlist ??= [];
      const existing = db.waitlist.find((w) => w.user_id === userId);
      if (existing) existing.comment = comment ?? existing.comment;
      else db.waitlist.push({ user_id: userId, email, comment, created_at: new Date().toISOString() });
    });
  }

  async adminListWaitlist(limit: number) {
    return [...(load().waitlist ?? [])].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, limit);
  }

  async adminCountWaitlist() {
    return load().waitlist?.length ?? 0;
  }

  async deleteUserData(userId: string) {
    mutate((db) => {
      db.waitlist = (db.waitlist ?? []).filter((w) => w.user_id !== userId);
      db.profiles = db.profiles.filter((p) => p.id !== userId);
      db.tasks = db.tasks.filter((t) => t.user_id !== userId);
      db.submissions = db.submissions.filter((s) => s.user_id !== userId);
      db.grammar_answers = db.grammar_answers.filter((a) => a.user_id !== userId);
    });
  }
}
