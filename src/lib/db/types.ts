import type { GrammarTopic, TaskType, Variety } from "@/config/exams";
import type { UiLanguage } from "@/i18n";
import type { Grading } from "@/lib/schemas";
import type { BarbarismMatch } from "@/lib/barbarisms";

export type Plan = "free" | "premium";

export interface Profile {
  id: string;
  email: string | null;
  variety: Variety;
  certifier: string;
  ui_language: UiLanguage;
  plan: Plan;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  subscription_status: string | null;
  free_corrections_used: number;
  created_at: string;
}

export interface TaskRow {
  id: string;
  user_id: string;
  variety: Variety;
  certifier: string;
  task_type: TaskType;
  /** Primera línea: título; después, el enunciado. */
  instructions: string;
  source_text: string | null;
  recipient: string;
  register: string;
  word_min: number;
  word_max: number;
  time_limit_minutes: number | null;
  created_at: string;
}

export type NewTask = Omit<TaskRow, "id" | "created_at">;

export interface SubmissionRow {
  id: string;
  task_id: string;
  user_id: string;
  response_text: string;
  word_count: number;
  flagged_barbarisms: BarbarismMatch[];
  feedback: Grading;
  overall_score: number;
  estimated_result: "apte" | "no_apte";
  created_at: string;
}

export type NewSubmission = Omit<SubmissionRow, "id" | "created_at">;

export interface SubmissionWithTask extends SubmissionRow {
  task: Pick<TaskRow, "id" | "task_type" | "instructions" | "variety" | "certifier" | "word_min" | "word_max">;
}

export interface GrammarQuestionRow {
  id: string;
  variety: Variety;
  topic: GrammarTopic;
  question: string;
  options: string[];
  correct_answer: string;
  explanation: string;
  status: "pending" | "approved";
  created_at: string;
}

export type NewGrammarQuestion = Omit<GrammarQuestionRow, "id" | "created_at">;

export interface GrammarAnswerRow {
  id: string;
  user_id: string;
  question_id: string;
  is_correct: boolean;
  answered_at: string;
}

export type BillingPatch = Partial<
  Pick<Profile, "plan" | "stripe_customer_id" | "stripe_subscription_id" | "subscription_status">
>;

export interface WaitlistRow {
  user_id: string;
  email: string;
  comment: string | null;
  created_at: string;
}

export type PreferencesPatch = Pick<Profile, "variety" | "certifier" | "ui_language">;

/**
 * Acceso a datos. Todas las operaciones de usuario reciben el userId y filtran
 * por él explícitamente (además de la RLS de Supabase).
 */
export interface Repo {
  getProfile(userId: string): Promise<Profile | null>;
  updatePreferences(userId: string, patch: PreferencesPatch): Promise<void>;
  incrementFreeCorrections(userId: string): Promise<void>;
  updateBilling(userId: string, patch: BillingPatch): Promise<void>;
  findProfileByStripeCustomer(customerId: string): Promise<Profile | null>;

  createTask(task: NewTask): Promise<TaskRow>;
  getTask(userId: string, taskId: string): Promise<TaskRow | null>;

  createSubmission(submission: NewSubmission): Promise<SubmissionRow>;
  getSubmission(userId: string, submissionId: string): Promise<SubmissionWithTask | null>;
  listSubmissions(userId: string, limit?: number): Promise<SubmissionWithTask[]>;
  listSubmissionsForTask(userId: string, taskId: string): Promise<SubmissionRow[]>;
  countSubmissionsSince(userId: string, sinceIso: string): Promise<number>;

  countGrammarAnswers(userId: string): Promise<number>;
  listApprovedQuestions(variety: Variety, topic: GrammarTopic | null, limit: number, excludeIds: string[]): Promise<GrammarQuestionRow[]>;
  insertQuestions(questions: NewGrammarQuestion[]): Promise<GrammarQuestionRow[]>;
  getQuestionsByIds(ids: string[]): Promise<GrammarQuestionRow[]>;
  listAnsweredQuestionIds(userId: string): Promise<string[]>;
  /** Preguntas cuya última respuesta del usuario fue incorrecta. */
  listWrongQuestionIds(userId: string, limit: number): Promise<string[]>;
  insertAnswers(userId: string, answers: Array<{ question_id: string; is_correct: boolean }>): Promise<void>;

  adminListQuestions(status: "pending" | "approved", limit: number): Promise<GrammarQuestionRow[]>;
  adminUpdateQuestion(id: string, patch: Partial<Omit<GrammarQuestionRow, "id" | "created_at">>): Promise<void>;
  adminDeleteQuestion(id: string): Promise<void>;

  getWaitlistEntry(userId: string): Promise<WaitlistRow | null>;
  /** Alta en la lista de espera; si ya estaba, actualiza el comentario. */
  joinWaitlist(userId: string, email: string, comment: string | null): Promise<void>;
  adminListWaitlist(limit: number): Promise<WaitlistRow[]>;
  adminCountWaitlist(): Promise<number>;

  deleteUserData(userId: string): Promise<void>;
}
