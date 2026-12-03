import type { GrammarTopic, TaskType, Variety } from "@/config/exams";
import { GRAMMAR_TOPICS } from "@/config/exams";
import { detectBarbarisms } from "@/lib/barbarisms";
import type { GeneratedTask, GradingError, GrammarQuestionInput } from "@/lib/schemas";
import { wordRangeStatus } from "@/lib/words";
import { MOCK_GRAMMAR_QUESTIONS, MOCK_IMPROVED_VERSIONS, MOCK_TASKS } from "./mock-data";

type UiLanguage = "ca" | "es";

export function mockTask(taskType: TaskType): GeneratedTask {
  const options = MOCK_TASKS[taskType];
  return options[Math.floor(Math.random() * options.length)];
}

interface OrthoRule {
  pattern: RegExp;
  correction: string;
  type: GradingError["type"];
  explanation: { ca: string; es: string };
  varieties?: Variety[];
}

// Errores ortográficos y de puntuación frecuentes que el modo simulación detecta.
const ORTHO_RULES: OrthoRule[] = [
  { pattern: /(?<![\p{L}])tambe(?![\p{L}])/giu, correction: "també", type: "ortografia", explanation: { ca: "Paraula aguda acabada en vocal: porta accent.", es: "Palabra aguda acabada en vocal: lleva acento." } },
  { pattern: /(?<![\p{L}])despres(?![\p{L}])/giu, correction: "després", type: "ortografia", explanation: { ca: "Aguda acabada en -es: porta accent.", es: "Aguda acabada en -es: lleva acento." } },
  { pattern: /(?<![\p{L}])aixo(?![\p{L}])/giu, correction: "això", type: "ortografia", explanation: { ca: "Aguda acabada en vocal: porta accent.", es: "Aguda acabada en vocal: lleva acento." } },
  { pattern: /(?<![\p{L}])perque(?![\p{L}])/giu, correction: "perquè", type: "ortografia", explanation: { ca: "Conjunció causal: s'escriu junta i amb accent.", es: "Conjunción causal: se escribe junta y con acento." } },
  { pattern: /(?<![\p{L}])supresió(?![\p{L}])/giu, correction: "supressió", type: "ortografia", explanation: { ca: "Essa sorda entre vocals: ss.", es: "Ese sorda entre vocales: ss." } },
  { pattern: /(?<![\p{L}'])es(?= que)(?![\p{L}])/gu, correction: "és", type: "ortografia", explanation: { ca: "Forma del verb ser: porta accent diacrític (és).", es: "Forma del verbo ser: lleva acento diacrítico (és)." } },
  { pattern: /(?<![\p{L}])mes de vint(?![\p{L}])/giu, correction: "més de vint", type: "ortografia", explanation: { ca: "Quantitatiu: «més», amb accent diacrític.", es: "Cuantitativo: «més», con acento diacrítico." } },
  { pattern: /(?<![\p{L}])al institut(?![\p{L}])/giu, correction: "a l'institut", type: "morfosintaxi", explanation: { ca: "L'article «el» s'apostrofa davant de vocal i no es contrau: «a l'institut».", es: "El artículo «el» se apostrofa ante vocal y no se contrae: «a l'institut»." } },
  { pattern: /(?<![\p{L}])per queixar-me(?![\p{L}])/giu, correction: "per a queixar-me", type: "morfosintaxi", explanation: { ca: "Finalitat davant d'infinitiu: «per a» (normativa AVL).", es: "Finalidad ante infinitivo: «per a» (normativa AVL)." }, varieties: ["valencia"] },
  { pattern: /(?<![\p{L}])per anar(?![\p{L}])/giu, correction: "per a anar", type: "morfosintaxi", explanation: { ca: "Finalitat davant d'infinitiu: «per a» (normativa AVL).", es: "Finalidad ante infinitivo: «per a» (normativa AVL)." }, varieties: ["valencia"] },
  { pattern: /(?<![\p{L}])(Per tant|A més|Per això|Finalment|Tanmateix) (?=[\p{L}])/gu, correction: "$1,", type: "puntuacio", explanation: { ca: "Connector a principi d'oració: va seguit de coma.", es: "Conector al principio de oración: va seguido de coma." } },
];

function findOrthoErrors(text: string, variety: Variety, uiLanguage: UiLanguage, alreadyFlagged: Set<string>): GradingError[] {
  const errors: GradingError[] = [];
  for (const rule of ORTHO_RULES) {
    if (rule.varieties && !rule.varieties.includes(variety)) continue;
    rule.pattern.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = rule.pattern.exec(text)) !== null) {
      const fragment = m[0].trim();
      const key = fragment.toLowerCase();
      if (alreadyFlagged.has(key)) continue;
      alreadyFlagged.add(key);
      errors.push({
        fragment,
        correction: rule.correction.replace("$1", m[1] ?? ""),
        explanation: rule.explanation[uiLanguage],
        type: rule.type,
      });
    }
  }
  return errors;
}

export interface MockGradingInput {
  text: string;
  variety: Variety;
  taskType: TaskType;
  uiLanguage: UiLanguage;
  wordCount: number;
  wordMin: number;
  wordMax: number;
}

const T = {
  ca: {
    barbarism: (s: string) => `Castellanisme. Forma recomanada: ${s}.`,
    adequacioOk: "Respon a la tasca i manté el registre demanat; el destinatari està ben identificat.",
    adequacioRange: (n: number, min: number, max: number) =>
      `El text té ${n} paraules i el rang demanat és ${min}–${max}: s'aplica una penalització proporcional.`,
    coherencia: "La informació està ordenada en paràgrafs, tot i que la progressió temàtica podria ser més clara en la part central.",
    cohesioLow: "Hi ha pocs connectors i alguns es repeteixen. Falten comes després dels connectors inicials.",
    cohesioOk: "Usa connectors variats i la puntuació és generalment correcta.",
    correccioMany: "Hi ha errors freqüents d'ortografia i barbarismes que no són propis d'un C1.",
    correccioFew: "Hi ha alguns errors puntuals que no dificulten la comprensió.",
    correccioNone: "No s'han detectat errors rellevants en la simulació.",
    riquesa: "Lèxic adequat però poc precís; convé incorporar més sinònims i estructures subordinades.",
    strengths: ["El text s'adapta al tipus de tasca demanat.", "La idea principal s'entén des del primer paràgraf.", "Es nota un esforç per organitzar el text en paràgrafs."],
    tips: [
      "Revisa els castellanismes marcats i memoritza'n la forma genuïna.",
      "Afig connectors més variats (tanmateix, per consegüent, ara bé) i posa coma després dels inicials.",
      "Ajusta l'extensió al rang de paraules i rellig el text per a revisar accents i ela geminada.",
    ],
  },
  es: {
    barbarism: (s: string) => `Castellanismo. Forma recomendada: ${s}.`,
    adequacioOk: "Responde a la tarea y mantiene el registro pedido; el destinatario está bien identificado.",
    adequacioRange: (n: number, min: number, max: number) =>
      `El texto tiene ${n} palabras y el rango pedido es ${min}–${max}: se aplica una penalización proporcional.`,
    coherencia: "La información está ordenada en párrafos, aunque la progresión temática podría ser más clara en la parte central.",
    cohesioLow: "Hay pocos conectores y algunos se repiten. Faltan comas tras los conectores iniciales.",
    cohesioOk: "Usa conectores variados y la puntuación es en general correcta.",
    correccioMany: "Hay errores frecuentes de ortografía y barbarismos impropios de un C1.",
    correccioFew: "Hay algunos errores puntuales que no dificultan la comprensión.",
    correccioNone: "No se han detectado errores relevantes en la simulación.",
    riquesa: "Léxico adecuado pero poco preciso; conviene incorporar más sinónimos y estructuras subordinadas.",
    strengths: ["El texto se adapta al tipo de tarea pedido.", "La idea principal se entiende desde el primer párrafo.", "Se nota un esfuerzo por organizar el texto en párrafos."],
    tips: [
      "Revisa los castellanismos marcados y memoriza su forma genuina.",
      "Añade conectores más variados (tanmateix, per consegüent, ara bé) y pon coma tras los iniciales.",
      "Ajusta la extensión al rango de palabras y relee el texto para revisar acentos y ela geminada.",
    ],
  },
};

const CONNECTORS = /(?<![\p{L}])(tanmateix|per tant|per consegüent|a més|ara bé|en primer lloc|en segon lloc|finalment|en definitiva|d'altra banda|no obstant això|per això)(?![\p{L}])/giu;

/**
 * Corrección simulada: realista y coherente con el texto real del alumno
 * (los fragmentos señalados existen en el texto, para que se puedan resaltar).
 */
export function mockGrading(input: MockGradingInput): unknown {
  const t = T[input.uiLanguage];
  const flagged = new Set<string>();

  const barbarismErrors: GradingError[] = detectBarbarisms(input.text, input.variety).flatMap((b) => {
    const key = b.match.toLowerCase();
    if (flagged.has(key)) return [];
    flagged.add(key);
    return [{ fragment: b.match, correction: b.suggestion.split(" / ")[0], explanation: t.barbarism(b.suggestion), type: "barbarisme" as const }];
  });
  const orthoErrors = findOrthoErrors(input.text, input.variety, input.uiLanguage, flagged);
  const errors = [...barbarismErrors, ...orthoErrors];

  const connectorCount = (input.text.match(CONNECTORS) ?? []).length;
  const range = wordRangeStatus(input.wordCount, input.wordMin, input.wordMax);

  const errorDensity = input.wordCount > 0 ? (errors.length / input.wordCount) * 100 : 10;
  const correccio = errorDensity > 4 ? 1 : errorDensity > 2 ? 2 : errorDensity > 0.8 ? 3 : errors.length > 0 ? 4 : 5;
  const cohesio = connectorCount >= 5 ? 4 : connectorCount >= 2 ? 3 : 2;
  const adequacio = range.status === "ok" ? 4 : range.deviationPct > 50 ? 1 : 3;
  const coherencia = input.wordCount < 60 ? 2 : 3;
  const riquesa = input.wordCount < 60 ? 2 : 3;

  const criteria = [
    { name: "adequacio", score: adequacio, max: 5, comment: range.status === "ok" ? t.adequacioOk : t.adequacioRange(input.wordCount, input.wordMin, input.wordMax) },
    { name: "coherencia", score: coherencia, max: 5, comment: t.coherencia },
    { name: "cohesio", score: cohesio, max: 5, comment: cohesio >= 3 ? t.cohesioOk : t.cohesioLow },
    { name: "correccio", score: correccio, max: 5, comment: errors.length === 0 ? t.correccioNone : correccio <= 2 ? t.correccioMany : t.correccioFew },
    { name: "riquesa", score: riquesa, max: 5, comment: t.riquesa },
  ];

  const total = criteria.reduce((sum, c) => sum + c.score, 0);

  return {
    criteria,
    overall_score: (total / 25) * 10,
    estimated_result: "no_apte",
    errors,
    strengths: t.strengths.slice(0, 2),
    priority_tips: t.tips,
    improved_version: MOCK_IMPROVED_VERSIONS[input.taskType],
  };
}

export function mockGrammarQuestions(topic: GrammarTopic | undefined, count: number): Array<GrammarQuestionInput & { topic: GrammarTopic }> {
  const topics = topic ? [topic] : [...GRAMMAR_TOPICS];
  const pool = topics.flatMap((tp) => MOCK_GRAMMAR_QUESTIONS[tp].map((q) => ({ ...q, topic: tp })));
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
