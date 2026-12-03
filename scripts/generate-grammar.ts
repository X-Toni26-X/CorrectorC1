/**
 * Genera lotes de preguntas de gramática por variedad y tema con estado "pending".
 * Después se revisan y aprueban en /admin/preguntes.
 *
 * Uso:
 *   npm run generate:grammar -- --variety=valencia --topic=pronoms_febles --count=10
 *   npm run generate:grammar -- --variety=all --topic=all --count=8
 *   npm run generate:grammar -- --dry-run          (muestra las preguntas sin guardarlas)
 *
 * Destino: Supabase (si NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY están definidas)
 * o el almacén local .data/local-db.json (modo simulación).
 * Si MOCK_AI=true o falta ANTHROPIC_API_KEY, usa preguntas de ejemplo.
 */
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { GRAMMAR_TOPICS, VARIETIES, type GrammarTopic, type Variety } from "../src/config/exams";
import { callStructured, withOneRetry } from "../src/lib/ai/client";
import { mockGrammarQuestions } from "../src/lib/ai/mock";
import { grammarSystemPrompt, grammarUserPrompt } from "../src/lib/ai/prompts";
import { grammarQuestionSchema, grammarQuestionWireSchema, type GrammarQuestionInput } from "../src/lib/schemas";

function arg(name: string, fallback: string): string {
  const found = process.argv.find((a) => a.startsWith(`--${name}=`));
  return found ? found.split("=").slice(1).join("=") : fallback;
}

const dryRun = process.argv.includes("--dry-run");
const varietyArg = arg("variety", "all");
const topicArg = arg("topic", "all");
const count = Math.min(30, Math.max(1, Number.parseInt(arg("count", "10"), 10) || 10));

const varieties: Variety[] = varietyArg === "all" ? [...VARIETIES] : [varietyArg as Variety];
const topics: GrammarTopic[] = topicArg === "all" ? [...GRAMMAR_TOPICS] : [topicArg as GrammarTopic];

for (const v of varieties) if (!VARIETIES.includes(v)) throw new Error(`Varietat desconeguda: ${v}`);
for (const t of topics) if (!GRAMMAR_TOPICS.includes(t)) throw new Error(`Tema desconegut: ${t}`);

const mock = process.env.MOCK_AI === "true" || !process.env.ANTHROPIC_API_KEY;
const model = process.env.ANTHROPIC_MODEL_GENERATION || "claude-haiku-5-5";

async function generate(variety: Variety, topic: GrammarTopic): Promise<GrammarQuestionInput[]> {
  if (mock) {
    return mockGrammarQuestions(topic, count).map((q) => ({
      question: q.question,
      options: q.options,
      correct_answer: q.correct_answer,
      explanation: q.explanation,
    }));
  }
  return withOneRetry(async () => {
    const raw = await callStructured({
      model,
      system: grammarSystemPrompt(variety),
      user: grammarUserPrompt({ topic, count }),
      wireSchema: grammarQuestionWireSchema,
      maxTokens: 8000,
      effort: "low",
    });
    return raw.questions.flatMap((q) => {
      const parsed = grammarQuestionSchema.safeParse(q);
      return parsed.success ? [parsed.data] : [];
    });
  });
}

type Row = GrammarQuestionInput & { variety: Variety; topic: GrammarTopic; status: "pending" };

async function save(rows: Row[]) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    const supabase = createClient(url, key, { auth: { persistSession: false } });
    const { error } = await supabase.from("grammar_questions").insert(rows);
    if (error) throw new Error(`Supabase: ${error.message}`);
    return "Supabase";
  }
  const file = path.join(process.cwd(), ".data", "local-db.json");
  if (!fs.existsSync(file)) {
    throw new Error("No hi ha Supabase configurat ni .data/local-db.json. Arranca primer l'app en mode local (npm run dev).");
  }
  const db = JSON.parse(fs.readFileSync(file, "utf8")) as { grammar_questions: unknown[] };
  const now = new Date().toISOString();
  db.grammar_questions.push(...rows.map((r) => ({ ...r, id: randomUUID(), created_at: now })));
  fs.writeFileSync(file, JSON.stringify(db, null, 2));
  return file;
}

async function main() {
  console.log(`Generant ${count} preguntes per tema · varietats: ${varieties.join(", ")} · temes: ${topics.join(", ")} · ${mock ? "MODE SIMULACIÓ" : `model ${model}`}`);
  const all: Row[] = [];
  for (const variety of varieties) {
    for (const topic of topics) {
      try {
        const questions = await generate(variety, topic);
        all.push(...questions.map((q) => ({ ...q, variety, topic, status: "pending" as const })));
        console.log(`  ✓ ${variety} / ${topic}: ${questions.length}`);
      } catch (error) {
        console.error(`  ✗ ${variety} / ${topic}:`, error instanceof Error ? error.message : error);
      }
    }
  }
  if (dryRun) {
    console.log(JSON.stringify(all, null, 2));
    return;
  }
  if (all.length === 0) {
    console.log("No s'ha generat cap pregunta.");
    return;
  }
  const destination = await save(all);
  console.log(`Guardades ${all.length} preguntes (pending) a ${destination}. Revisa-les a /admin/preguntes.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
