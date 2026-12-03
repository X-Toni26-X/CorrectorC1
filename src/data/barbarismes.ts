import type { Variety } from "@/config/exams";

/**
 * Diccionario de barbarismos frecuentes (sobre todo castellanismos) en textos
 * de nivel C1. La detección es automática y puede dar falsos positivos: las
 * coincidencias se pasan a la IA, que decide si son errores reales en contexto.
 *
 * - `forms`: formas que se buscan (minúsculas; se compara sin distinguir mayúsculas).
 *   Pueden ser expresiones de varias palabras.
 * - `correct`: forma o formas correctas recomendadas en general.
 * - `byVariety`: forma correcta recomendada para una variedad concreta.
 * - `onlyVarieties`: si existe, la entrada solo se aplica a esas variedades
 *   (porque en las demás la forma está admitida).
 * - `note`: aclaración breve.
 */
export interface BarbarismEntry {
  id: string;
  forms: string[];
  correct: string;
  byVariety?: Partial<Record<Variety, string>>;
  onlyVarieties?: Variety[];
  note?: string;
}

export const BARBARISMES: BarbarismEntry[] = [
  // --- Marcadores y conectores ---
  { id: "bueno", forms: ["bueno", "buenu"], correct: "bé / bo", note: "Com a marcador: bé, bo, doncs." },
  { id: "vale", forms: ["vale"], correct: "d'acord / entesos" },
  { id: "pues", forms: ["pues"], correct: "doncs", byVariety: { valencia: "doncs / puix" } },
  { id: "entonces", forms: ["entonces", "entonses"], correct: "aleshores / llavors", byVariety: { valencia: "aleshores / llavors / doncs" } },
  { id: "luego", forms: ["luego"], correct: "després / doncs" },
  { id: "osea", forms: ["osea", "o sea"], correct: "és a dir / o sigui", byVariety: { valencia: "és a dir / o siga" } },
  { id: "venga", forms: ["venga"], correct: "vinga / au / som-hi" },
  { id: "vaya", forms: ["vaya"], correct: "vaja" },
  { id: "vamos", forms: ["vamos"], correct: "som-hi / anem" },
  { id: "sin-embargo", forms: ["sin embargo", "sense embargo", "sin embarg"], correct: "tanmateix / no obstant això / però" },
  { id: "aunque", forms: ["aunque"], correct: "encara que / tot i que" },
  { id: "quizas", forms: ["quizás", "quizas", "quisàs", "quizàs", "quiçàs"], correct: "potser / tal vegada" },
  { id: "ademes", forms: ["ademés", "ademes", "además"], correct: "a més / a més a més" },
  { id: "todavia", forms: ["todavia", "todavía"], correct: "encara" },
  { id: "encima", forms: ["encima"], correct: "a sobre / damunt / a més" },
  { id: "enseguida", forms: ["enseguida", "en seguida"], correct: "de seguida / tot seguit" },
  { id: "per-lo-tant", forms: ["per lo tant"], correct: "per tant / per consegüent" },
  { id: "per-lo-general", forms: ["per lo general"], correct: "en general / generalment" },
  { id: "a-lo-millor", forms: ["a lo millor", "a lo mejor"], correct: "potser / tal vegada" },
  { id: "de-totes-formes", forms: ["de totes formes"], correct: "de totes maneres / en tot cas" },
  { id: "per-suposat", forms: ["per suposat"], correct: "per descomptat / és clar" },
  { id: "a-nivell-de", forms: ["a nivell de"], correct: "pel que fa a / quant a / en l'àmbit de" },
  { id: "en-base-a", forms: ["en base a"], correct: "d'acord amb / a partir de / sobre la base de" },
  { id: "degut-a", forms: ["degut a"], correct: "a causa de / per causa de", note: "En registre formal és preferible 'a causa de'." },
  { id: "hasta", forms: ["hasta"], correct: "fins a / fins" },
  { id: "desde", forms: ["desde"], correct: "des de / des que" },
  { id: "hasta-luego", forms: ["hasta luego", "fins luego"], correct: "fins després / a reveure / fins ara" },
  { id: "ojala", forms: ["ojalá", "ojala"], correct: "tant de bo / ojalà", byVariety: { catala_central: "tant de bo", catala_balear: "tant de bo / així" } },
  { id: "mientras", forms: ["mientras"], correct: "mentre", byVariety: { valencia: "mentre / mentres" } },
  { id: "a-por", forms: ["a por"], correct: "a buscar / a cercar" },

  // --- Article neutre 'lo' ---
  { id: "lo-que", forms: ["lo que"], correct: "el que / allò que / la qual cosa" },
  { id: "lo-mes", forms: ["lo més"], correct: "el més / la cosa més" },
  { id: "lo-millor", forms: ["lo millor", "lo pitjor"], correct: "el millor / el pitjor / la millor cosa" },
  { id: "lo-important", forms: ["lo important"], correct: "l'important / el que és important" },
  { id: "lo-de", forms: ["lo de"], correct: "allò de / el fet de / l'afer de" },
  { id: "els-demes", forms: ["els demés", "les demés", "lo demés", "demés"], correct: "els altres / la resta" },

  // --- Perífrasis y construcciones ---
  { id: "tenir-que", forms: ["tenir que", "tindre que", "tinc que", "tens que", "té que", "tenim que", "teniu que", "tenen que", "tenia que", "tindré que", "tindria que"], correct: "haver de / caldre", note: "Obligació: 'haver de' + infinitiu (he de, hem de)." },
  { id: "hi-ha-que", forms: ["hi ha que", "hi havia que", "hi haurà que"], correct: "cal / s'ha de / hem de" },
  { id: "donar-se-compte", forms: ["donar-se compte", "donar-me compte", "em vaig donar compte", "et vas donar compte", "es va donar compte", "es dona compte", "es dóna compte", "me'n vaig donar compte"], correct: "adonar-se" },
  { id: "complir-anys", forms: ["complir anys", "complix anys", "compleix anys", "complisc anys", "compleixo anys"], correct: "fer anys" },
  { id: "dar", forms: ["dar", "dar-li"], correct: "donar" },

  // --- Verbos ---
  { id: "apuntar-se", forms: ["apuntar-se", "apuntar-me", "apuntar-te", "apuntar-nos", "m'he apuntat", "t'has apuntat", "s'ha apuntat", "m'apunte", "m'apunto"], correct: "inscriure's / matricular-se", note: "En registre formal, millor 'inscriure's'." },
  { id: "disfrutar", forms: ["disfrutar", "disfrute", "disfruta", "disfruten", "disfrutat", "disfrutem", "disfruto"], correct: "gaudir / fruir / passar-ho bé" },
  { id: "encontrar", forms: ["encontrar", "encontrat", "encontrada", "encontro"], correct: "trobar" },
  { id: "enterar-se", forms: ["enterar-se", "enterar-me", "m'he enterat", "s'ha enterat", "enterat"], correct: "assabentar-se" },
  { id: "despedir-se", forms: ["despedir-se", "despedir-me", "despedida"], correct: "acomiadar-se / comiat" },
  { id: "averiguar", forms: ["averiguar", "averiguat"], correct: "esbrinar / descobrir" },
  { id: "lograr", forms: ["lograr", "lograt", "logre", "logra", "logren"], correct: "aconseguir / assolir" },
  { id: "assustar", forms: ["assustar", "assustat", "assustada", "assusta", "asustar"], correct: "espantar / esglaiar" },
  { id: "estropejar", forms: ["estropejar", "estropejat", "estropejada", "estropear"], correct: "espatllar / fer malbé" },
  { id: "quejar-se", forms: ["quejar-se", "quejar-me", "quejem", "queixar-me de que"], correct: "queixar-se (de)" },
  { id: "empenyar-se", forms: ["empenyar-se", "s'empenya", "m'empenye", "m'empenyo"], correct: "entestar-se / obstinar-se" },
  { id: "calentar", forms: ["calentar", "calentat"], correct: "escalfar", byVariety: { valencia: "escalfar / calfar" } },
  { id: "ganar", forms: ["ganar", "ganat"], correct: "guanyar" },
  { id: "sacar", forms: ["sacar", "sacat"], correct: "treure", byVariety: { valencia: "traure / treure" } },
  { id: "pillar", forms: ["pillar", "pillat", "pillada"], correct: "agafar / enxampar" },
  { id: "subir", forms: ["subir"], correct: "pujar" },
  { id: "bajar", forms: ["bajar", "bajat"], correct: "baixar" },
  { id: "solicitar", forms: ["solicitar", "solicite", "solicito", "solicitud", "solicituds"], correct: "sol·licitar / sol·licitud", note: "Amb ela geminada." },
  { id: "anular", forms: ["anulat", "anulada", "anulació"], correct: "anul·lar / anul·lació", note: "Amb ela geminada." },
  { id: "destrozar", forms: ["destrozar", "destrozat"], correct: "destrossar" },

  // --- Sustantivos ---
  { id: "cumpleanys", forms: ["cumpleanys", "cumpleaños"], correct: "aniversari" },
  { id: "cuidado", forms: ["cuidado"], correct: "compte / alerta / cura" },
  { id: "fallo", forms: ["un fallo", "el fallo", "fallos"], correct: "errada / error / fallada" },
  { id: "gasto", forms: ["un gasto", "el gasto", "gastos"], correct: "despesa / despeses" },
  { id: "jefe", forms: ["jefe", "jefa", "jefes"], correct: "cap / director / responsable" },
  { id: "lio", forms: ["lío", "un lio"], correct: "embolic / merder" },
  { id: "rato", forms: ["rato", "ratet"], correct: "estona" },
  { id: "regalo", forms: ["un regalo", "el regalo", "regalos"], correct: "regal / obsequi" },
  { id: "sueldo", forms: ["sueldo"], correct: "sou / salari" },
  { id: "duda", forms: ["duda", "dudes"], correct: "dubte / dubtes" },
  { id: "cuento", forms: ["cuento"], correct: "conte" },
  { id: "vivenda", forms: ["vivenda", "vivendes", "vivienda"], correct: "habitatge" },
  { id: "basura", forms: ["basura", "bassura"], correct: "fem / brossa / escombraries" },
  { id: "bocadillo", forms: ["bocadillo", "bocata"], correct: "entrepà" },
  { id: "barco", forms: ["barco", "barcos"], correct: "vaixell / barca" },
  { id: "pared", forms: ["pared"], correct: "paret" },
  { id: "tarea", forms: ["tarea", "tareas"], correct: "tasca / feina" },
  { id: "busqueda", forms: ["búsqueda", "busqueda"], correct: "cerca / recerca" },
  { id: "aconteixement", forms: ["aconteixement", "acontecimiento"], correct: "esdeveniment / fet" },
  { id: "disparate", forms: ["disparate"], correct: "disbarat" },
  { id: "vistazo", forms: ["vistazo", "vistaso"], correct: "ullada / cop d'ull" },
  { id: "escaparate", forms: ["escaparate"], correct: "aparador" },
  { id: "plaç", forms: ["plaç", "plazo"], correct: "termini" },
  { id: "garaje", forms: ["garaje"], correct: "garatge" },
  { id: "viaje", forms: ["viaje"], correct: "viatge" },
  { id: "apellit", forms: ["apellit", "apellido", "apellidos"], correct: "cognom / cognoms" },
  { id: "contrasenya", forms: ["contraseña"], correct: "contrasenya" },
  { id: "hacienda", forms: ["hacienda"], correct: "Hisenda" },
  { id: "acera", forms: ["acera"], correct: "vorera" },
  { id: "pasillo", forms: ["pasillo", "passillo"], correct: "passadís" },
  { id: "sombra", forms: ["sombra"], correct: "ombra" },
  { id: "suelo", forms: ["suelo"], correct: "terra / sòl" },
  { id: "medio-ambient", forms: ["medio ambient", "medi ambiente"], correct: "medi ambient" },
  { id: "veces", forms: ["veces", "a veces"], correct: "vegades / a vegades" },
  { id: "mentira", forms: ["mentira", "mentires"], correct: "mentida", onlyVarieties: ["catala_central", "catala_balear"], note: "En valencià 'mentira' és normativa (DNV)." },
  { id: "colegi", forms: ["colegi", "colegis"], correct: "col·legi", note: "Amb ela geminada." },

  // --- Adjetivos y cuantificadores ---
  { id: "barato", forms: ["barato", "baratos"], correct: "barat / barats" },
  { id: "algo", forms: ["algo"], correct: "alguna cosa / quelcom" },
  { id: "esto", forms: ["esto"], correct: "això", byVariety: { valencia: "açò / això" } },
  { id: "alrededor", forms: ["alrededor", "al rededor"], correct: "al voltant / entorn" },

  // --- Fórmulas de cartas ---
  { id: "querido", forms: ["querido", "querida", "queridos"], correct: "estimat / estimada / benvolgut" },
  { id: "saludos", forms: ["saludos", "un saludo", "un saludu"], correct: "salutacions / una salutació cordial" },
  { id: "a-la-major-brevetat", forms: ["a la major brevetat", "a la major brevedat"], correct: "com més aviat millor / tan prompte com siga possible", byVariety: { catala_central: "com més aviat millor / tan aviat com sigui possible", catala_balear: "com més aviat millor / tan aviat com sigui possible" } },
];
