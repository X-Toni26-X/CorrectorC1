// Sin "server-only" para poder usarlo también desde scripts/generate-grammar.ts.
// Nunca se importa desde componentes de cliente: la clave no sale del servidor.
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { ZodError, type z } from "zod";

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!client) {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, maxRetries: 2, timeout: 120_000 });
  }
  return client;
}

export class AiOutputError extends Error {
  constructor(
    message: string,
    public readonly kind: "invalid_output" | "refusal" | "truncated",
  ) {
    super(message);
    this.name = "AiOutputError";
  }
}

export interface StructuredCallOptions<S extends z.ZodType> {
  model: string;
  system: string;
  user: string;
  wireSchema: S;
  maxTokens: number;
  effort: "low" | "medium" | "high";
}

/**
 * Llamada a Claude con salida estructurada (JSON validado contra el esquema "wire").
 * - Pensamiento adaptativo (por defecto en los modelos actuales).
 * - Fallback de servidor (salvo Haiku, que no lo admite): si el modelo rechaza la
 *   petición por política, la API la reintenta con su modelo de respaldo por defecto.
 * Devuelve el objeto parseado; la validación estricta la hace quien llama.
 */
export async function callStructured<S extends z.ZodType>(opts: StructuredCallOptions<S>): Promise<z.infer<S>> {
  // Haiku no tiene fallback de servidor: enviar `fallbacks` con ese modelo da un 400.
  const fallback = opts.model.includes("haiku") ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const };
  const response = await getClient().beta.messages.parse({
    model: opts.model,
    max_tokens: opts.maxTokens,
    ...fallback,
    system: opts.system,
    messages: [{ role: "user", content: opts.user }],
    output_config: {
      effort: opts.effort,
      format: betaZodOutputFormat(opts.wireSchema),
    },
  });

  if (response.stop_reason === "refusal") {
    throw new AiOutputError("El model ha rebutjat la petició", "refusal");
  }
  if (response.stop_reason === "max_tokens") {
    throw new AiOutputError("Resposta truncada (max_tokens)", "truncated");
  }
  if (response.parsed_output == null) {
    throw new AiOutputError("Resposta sense JSON vàlid", "invalid_output");
  }
  return response.parsed_output as z.infer<S>;
}

/**
 * Ejecuta `fn` y, si falla por salida inválida (JSON o validación Zod), lo
 * reintenta una sola vez. Los errores HTTP ya los reintenta el SDK.
 */
export async function withOneRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    const retryable =
      (error instanceof AiOutputError && error.kind !== "refusal") ||
      error instanceof ZodError;
    if (!retryable) throw error;
    return await fn();
  }
}

export { Anthropic };
