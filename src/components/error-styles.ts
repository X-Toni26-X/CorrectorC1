import type { ErrorType } from "@/config/exams";

/** Estilos por tipo de error (fondo + subrayado). El tipo siempre se indica también con texto. */
export const ERROR_STYLES: Record<ErrorType, { mark: string; dot: string }> = {
  ortografia: { mark: "bg-red-100 border-b-2 border-red-500", dot: "bg-red-500" },
  morfosintaxi: { mark: "bg-orange-100 border-b-2 border-orange-500", dot: "bg-orange-500" },
  lexic: { mark: "bg-amber-100 border-b-2 border-amber-500", dot: "bg-amber-500" },
  barbarisme: { mark: "bg-fuchsia-100 border-b-2 border-fuchsia-500", dot: "bg-fuchsia-500" },
  puntuacio: { mark: "bg-sky-100 border-b-2 border-sky-500", dot: "bg-sky-500" },
  registre: { mark: "bg-violet-100 border-b-2 border-violet-500", dot: "bg-violet-500" },
  cohesio: { mark: "bg-emerald-100 border-b-2 border-emerald-600", dot: "bg-emerald-600" },
};

export const AUTO_STYLE = "border-b-2 border-dashed border-fuchsia-400";
