import type { Variety } from "@/config/exams";
import { ca, type Dictionary } from "./ca";
import { es } from "./es";

export type UiLanguage = "ca" | "es";
export type { Dictionary };

const dictionaries: Record<UiLanguage, Dictionary> = { ca, es };

export function getDictionary(lang: UiLanguage): Dictionary {
  return dictionaries[lang] ?? ca;
}

/** Nombre de la lengua según variedad e idioma de la interfaz. */
export function languageName(variety: Variety, lang: UiLanguage): string {
  if (lang === "es") return variety === "valencia" ? "valenciano" : "catalán";
  return variety === "valencia" ? "valencià" : "català";
}

/** Sustituye {clave} por su valor. {llengua} se rellena automáticamente si se pasa la variedad. */
export function fmt(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => (key in vars ? String(vars[key]) : `{${key}}`));
}

export function isUiLanguage(value: unknown): value is UiLanguage {
  return value === "ca" || value === "es";
}

export const UI_LANG_COOKIE = "ui_lang";
export const VARIETY_COOKIE = "variety";
