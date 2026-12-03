import type { GrammarQuestionRow } from "@/lib/db/types";

/** Pregunta tal como se envía al cliente: sin la respuesta ni la explicación. */
export interface PublicQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
}

export function toPublicQuestion(q: GrammarQuestionRow): PublicQuestion {
  return { id: q.id, topic: q.topic, question: q.question, options: q.options };
}

function normalizeAnswer(value: string): string {
  return value
    .normalize("NFC")
    .toLowerCase()
    .replace(/[’`´]/g, "'")
    .replace(/l\.l/g, "l·l")
    .replace(/\s+/g, " ")
    .replace(/[.;:!?]+$/g, "")
    .trim();
}

/** Compara la respuesta del usuario; admite alternativas separadas por " | ". */
export function isCorrectAnswer(question: Pick<GrammarQuestionRow, "correct_answer" | "options">, answer: string): boolean {
  if (question.options.length > 0) return answer === question.correct_answer;
  const accepted = question.correct_answer.split("|").map(normalizeAnswer).filter(Boolean);
  return accepted.includes(normalizeAnswer(answer));
}
