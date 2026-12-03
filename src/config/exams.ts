/**
 * Configuración central de variedades, certificadoras, tipos de tarea,
 * rangos de palabras, tiempos y criterios de corrección.
 *
 * IMPORTANTE: los rangos de palabras y los tiempos son valores por defecto
 * razonables. Cada certificadora publica su propia guía de la prueba y puede
 * cambiarlos de una convocatoria a otra.
 * TODO: verificar amb la guia oficial de cada certificadora abans de cada convocatòria.
 */

export const VARIETIES = ["valencia", "catala_central", "catala_balear"] as const;
export type Variety = (typeof VARIETIES)[number];

export const TASK_TYPES = [
  "carta_formal",
  "carta_informal",
  "article_opinio",
  "informe",
  "text_argumentatiu",
  "resum",
] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export const CRITERIA = [
  "adequacio",
  "coherencia",
  "cohesio",
  "correccio",
  "riquesa",
] as const;
export type CriterionName = (typeof CRITERIA)[number];

export const ERROR_TYPES = [
  "ortografia",
  "morfosintaxi",
  "lexic",
  "barbarisme",
  "puntuacio",
  "registre",
  "cohesio",
] as const;
export type ErrorType = (typeof ERROR_TYPES)[number];

export const GRAMMAR_TOPICS = [
  "pronoms_febles",
  "preposicions",
  "accentuacio",
  "sibilants",
  "b_v",
  "g_j",
  "concordanca",
  "barbarismes",
  "lexic",
] as const;
export type GrammarTopic = (typeof GRAMMAR_TOPICS)[number];

export interface VarietyConfig {
  id: Variety;
  /** Nombre de la lengua tal como se muestra en la interfaz. */
  languageName: string;
  label: string;
  normative: string;
  normativeFull: string;
  certifiers: string[];
  /**
   * Formas que la IA NUNCA debe marcar como error en esta variedad.
   * Se insertan literalmente en el prompt de sistema.
   * TODO: verificar amb la guia oficial i la normativa vigent.
   */
  acceptedForms: string[];
}

export const VARIETY_CONFIG: Record<Variety, VarietyConfig> = {
  valencia: {
    id: "valencia",
    languageName: "valencià",
    label: "Valencià (AVL)",
    normative: "AVL",
    normativeFull: "Acadèmia Valenciana de la Llengua (Gramàtica normativa valenciana i Diccionari normatiu valencià)",
    certifiers: ["jqcv", "cieacova", "eoi_valencia"],
    acceptedForms: [
      "Demostratius este, esta, estos, estes; eixe, eixa, eixos, eixes (i també aquest, aqueix, aquell).",
      "Incoatius en -isc, -ix, -ixen: servisc, servix, servixen; patisc, patix (i també -eix, -eixen).",
      "Primera persona del present d'indicatiu en -e o sense desinència: jo cante, jo teme, jo dorm, jo córrec.",
      "Present de subjuntiu en -e, -es, -en: que cante, que cantes, que canten; i en -a: que tinga, que vinga, que isca.",
      "Imperfet de subjuntiu en -ara/-era/-ira: cantara, temera, dormira (i també -és/-às).",
      "Infinitius tindre, vindre, valdre, doldre (i també tenir, venir, valer).",
      "Accentuació oberta/tancada valenciana: anglés, francés, cinqué, conéixer, néixer, ix, també (grafia é en molts casos on el català central fa è).",
      "Possessius meua, teua, seua, meues, teues, seues (i també meva, teva, seva).",
      "Numerals desset, díhuit, dènou (i també disset, divuit, dinou); huit, huitanta.",
      "Formes lèxiques valencianes: xiquet, eixir, espill, melic, torcar, vesprada, rabosa, aplegar (arribar), asseure's / seure, véncer, ací, ahí, prompte, mentres (i també mentre).",
      "Pronoms febles en forma plena davant de verb: me, te, se, mos/ens, vos/us, los/els (me'n vaig, mos va dir, vos ho done).",
      "Participis valencians: complit, establit, oferit, cobert (i també complert en sentit d'acabat).",
    ],
  },
  catala_central: {
    id: "catala_central",
    languageName: "català",
    label: "Català central (IEC)",
    normative: "IEC",
    normativeFull: "Institut d'Estudis Catalans (Gramàtica de la llengua catalana, 2016, i DIEC2)",
    certifiers: ["generalitat_catalunya", "eoi_catalunya"],
    acceptedForms: [
      "Demostratius aquest, aquesta, aquests, aquestes; aquell; i aqueix en registres molt formals.",
      "Incoatius en -eixo, -eixes, -eix, -eixen: serveixo, serveix, serveixen.",
      "Primera persona del present d'indicatiu en -o: jo canto, jo temo, jo dormo.",
      "Present de subjuntiu en -i: que canti, que cantis, que cantin; que tingui, que vingui.",
      "Infinitius tenir, venir, valer, doldre.",
      "Possessius meva, teva, seva (i també meua, teua, seua, admeses per l'IEC).",
      "Accentuació oriental: anglès, francès, cinquè, conèixer, néixer.",
      "Formes admeses per la GIEC (2016) com a variants geogràfiques: no s'han de marcar com a error si són normatives, encara que siguin pròpies d'una altra varietat.",
    ],
  },
  catala_balear: {
    id: "catala_balear",
    languageName: "català",
    label: "Català de les Illes Balears (IEC)",
    normative: "IEC (formes balears)",
    normativeFull: "Institut d'Estudis Catalans, amb les formes pròpies de les Illes Balears admeses per la GIEC (2016)",
    certifiers: ["govern_illes_balears", "eoi_illes_balears"],
    acceptedForms: [
      "Primera persona del present d'indicatiu sense desinència: jo cant, jo tem, jo dorm, jo pens; i també en -o.",
            "Incoatius en -esc, -eix: servesc, serveixes, serveix; patesc.",
      "Imperfet de subjuntiu en -às/-ás, -és, -ís: cantàs, cantassis, temés, dormís.",
      "Possessius meva, teva, seva (i també meua, teua, seua).",
      "Article salat (es, sa, ses) NOMÉS en registre informal o en textos que reprodueixen la parla; en registre formal correspon l'article literari (el, la, els, les): no es marca com a error en una carta informal, però sí s'ha de comentar en un text formal com a qüestió de registre.",
      "Lèxic balear normatiu: al·lot, al·lota, horabaixa, moix, ca (casa), granera, capell, cercar, devers, enfora, prest, aferrar, tassó.",
    ],
  },
};

export interface CertifierConfig {
  id: string;
  label: string;
  varieties: Variety[];
  /** TODO: verificar amb la guia oficial. Temps de la tasca d'expressió escrita, en minuts. */
  defaultTimeMinutes: number;
  /** Nota global sobre 10 que es considera "apte" en aquesta app (orientatiu). */
  passMark: number;
  notes: string;
}

export const CERTIFIERS: Record<string, CertifierConfig> = {
  jqcv: {
    id: "jqcv",
    label: "JQCV (Junta Qualificadora de Coneixements de Valencià)",
    varieties: ["valencia"],
    defaultTimeMinutes: 90,
    passMark: 5,
    notes: "TODO: verificar amb la guia oficial. Prova d'expressió escrita amb dues tasques.",
  },
  cieacova: {
    id: "cieacova",
    label: "CIEACOVA (universitats valencianes)",
    varieties: ["valencia"],
    defaultTimeMinutes: 90,
    passMark: 5,
    notes: "TODO: verificar amb la guia oficial.",
  },
  eoi_valencia: {
    id: "eoi_valencia",
    label: "EOI (Comunitat Valenciana)",
    varieties: ["valencia"],
    defaultTimeMinutes: 90,
    passMark: 5,
    notes: "TODO: verificar amb la guia oficial. Proves de certificació unificades.",
  },
  generalitat_catalunya: {
    id: "generalitat_catalunya",
    label: "Generalitat de Catalunya (DGPL / CPNL)",
    varieties: ["catala_central"],
    defaultTimeMinutes: 90,
    passMark: 5,
    notes: "TODO: verificar amb la guia oficial.",
  },
  eoi_catalunya: {
    id: "eoi_catalunya",
    label: "EOI (Catalunya)",
    varieties: ["catala_central"],
    defaultTimeMinutes: 90,
    passMark: 5,
    notes: "TODO: verificar amb la guia oficial.",
  },
  govern_illes_balears: {
    id: "govern_illes_balears",
    label: "Govern de les Illes Balears (DG de Política Lingüística)",
    varieties: ["catala_balear"],
    defaultTimeMinutes: 90,
    passMark: 5,
    notes: "TODO: verificar amb la guia oficial.",
  },
  eoi_illes_balears: {
    id: "eoi_illes_balears",
    label: "EOI (Illes Balears)",
    varieties: ["catala_balear"],
    defaultTimeMinutes: 90,
    passMark: 5,
    notes: "TODO: verificar amb la guia oficial.",
  },
};

export const CERTIFIER_IDS = Object.keys(CERTIFIERS) as [string, ...string[]];

export interface TaskTypeConfig {
  id: TaskType;
  label: { ca: string; es: string };
  /** TODO: verificar amb la guia oficial de cada certificadora. */
  wordMin: number;
  /** TODO: verificar amb la guia oficial de cada certificadora. */
  wordMax: number;
  /** TODO: verificar amb la guia oficial. Temps orientatiu per a aquesta tasca. */
  timeMinutes: number;
  defaultRegister: "formal" | "informal" | "neutre";
  needsSourceText: boolean;
  description: string;
}

/**
 * Rangos por defecto: 200–250 palabras para las tareas largas y 120–150 para el resumen.
 * TODO: verificar amb la guia oficial — ajusta-ho per a cada certificadora si cal.
 */
export const TASK_TYPE_CONFIG: Record<TaskType, TaskTypeConfig> = {
  carta_formal: {
    id: "carta_formal",
    label: { ca: "Carta o correu formal", es: "Carta o correo formal" },
    wordMin: 200,
    wordMax: 250,
    timeMinutes: 45,
    defaultRegister: "formal",
    needsSourceText: false,
    description: "Carta o correu adreçat a una institució, empresa o persona amb qui no hi ha confiança.",
  },
  carta_informal: {
    id: "carta_informal",
    label: { ca: "Carta o correu informal", es: "Carta o correo informal" },
    wordMin: 200,
    wordMax: 250,
    timeMinutes: 45,
    defaultRegister: "informal",
    needsSourceText: false,
    description: "Carta o correu a una persona coneguda: amistat, família, companys.",
  },
  article_opinio: {
    id: "article_opinio",
    label: { ca: "Article d'opinió", es: "Artículo de opinión" },
    wordMin: 200,
    wordMax: 250,
    timeMinutes: 45,
    defaultRegister: "formal",
    needsSourceText: false,
    description: "Article per a un mitjà de comunicació o revista on es defensa una postura.",
  },
  informe: {
    id: "informe",
    label: { ca: "Informe", es: "Informe" },
    wordMin: 200,
    wordMax: 250,
    timeMinutes: 45,
    defaultRegister: "formal",
    needsSourceText: false,
    description: "Informe adreçat a una direcció o comissió amb dades, anàlisi i propostes.",
  },
  text_argumentatiu: {
    id: "text_argumentatiu",
    label: { ca: "Text argumentatiu", es: "Texto argumentativo" },
    wordMin: 200,
    wordMax: 250,
    timeMinutes: 45,
    defaultRegister: "formal",
    needsSourceText: false,
    description: "Text que presenta una tesi i la defensa amb arguments i contraarguments.",
  },
  resum: {
    id: "resum",
    label: { ca: "Resum d'un text", es: "Resumen de un texto" },
    wordMin: 120,
    wordMax: 150,
    timeMinutes: 30,
    defaultRegister: "neutre",
    needsSourceText: true,
    description: "Resum d'un text font d'unes 450–600 paraules, amb paraules pròpies.",
  },
};

export interface CriterionConfig {
  id: CriterionName;
  label: { ca: string; es: string };
  description: string;
  max: number;
  /** Descriptors de nivell C1 per a la puntuació 0–5. TODO: verificar amb la guia oficial. */
  descriptors: Record<0 | 1 | 2 | 3 | 4 | 5, string>;
}

export const CRITERIA_CONFIG: Record<CriterionName, CriterionConfig> = {
  adequacio: {
    id: "adequacio",
    label: { ca: "Adequació", es: "Adecuación" },
    description: "Compliment de la tasca, destinatari, registre i tipologia textual.",
    max: 5,
    descriptors: {
      0: "No respon a la tasca o el text és inintel·ligible.",
      1: "Respon parcialment; registre i tipologia inadequats de manera sistemàtica.",
      2: "Compleix la tasca amb mancances importants; el registre fluctua.",
      3: "Compleix la tasca; registre generalment adequat amb alguna inadequació.",
      4: "Compleix tots els punts; registre i convencions del gènere ben aplicats.",
      5: "Resposta completa i precisa; domini total del registre i del gènere.",
    },
  },
  coherencia: {
    id: "coherencia",
    label: { ca: "Coherència", es: "Coherencia" },
    description: "Organització de la informació, estructura i progressió temàtica.",
    max: 5,
    descriptors: {
      0: "Sense estructura reconeixible.",
      1: "Idees desordenades i repetitives; progressió molt deficient.",
      2: "Estructura bàsica; salts temàtics o paràgrafs poc delimitats.",
      3: "Estructura clara amb alguna irregularitat en la progressió.",
      4: "Informació ben organitzada en paràgrafs; progressió fluida.",
      5: "Organització impecable; cada paràgraf fa avançar el text amb precisió.",
    },
  },
  cohesio: {
    id: "cohesio",
    label: { ca: "Cohesió", es: "Cohesión" },
    description: "Connectors, puntuació, referències i mecanismes de cohesió.",
    max: 5,
    descriptors: {
      0: "Sense mecanismes de cohesió.",
      1: "Connectors molt limitats o incorrectes; puntuació deficient.",
      2: "Connectors bàsics i repetits; errors de puntuació freqüents.",
      3: "Connectors variats amb algun ús inadequat; puntuació generalment correcta.",
      4: "Connectors variats i precisos; referències i puntuació correctes.",
      5: "Cohesió àgil i natural, amb una gamma àmplia de recursos.",
    },
  },
  correccio: {
    id: "correccio",
    label: { ca: "Correcció", es: "Corrección" },
    description: "Ortografia, morfosintaxi i lèxic d'acord amb la normativa de la varietat.",
    max: 5,
    descriptors: {
      0: "Errors constants que impedeixen la comprensió.",
      1: "Errors greus i molt freqüents en tots els nivells.",
      2: "Errors freqüents, alguns de bàsics (nivell inferior a C1).",
      3: "Alguns errors, no sistemàtics, que no dificulten la comprensió.",
      4: "Errors esporàdics i poc rellevants.",
      5: "Pràcticament sense errors.",
    },
  },
  riquesa: {
    id: "riquesa",
    label: { ca: "Riquesa i varietat", es: "Riqueza y variedad" },
    description: "Vocabulari, estructures sintàctiques i precisió lèxica.",
    max: 5,
    descriptors: {
      0: "Repertori insuficient per a la tasca.",
      1: "Lèxic molt bàsic i repetitiu; estructures simples.",
      2: "Lèxic general amb repeticions; poca varietat sintàctica.",
      3: "Lèxic adequat i alguna estructura complexa.",
      4: "Lèxic precís i variat; estructures complexes ben resoltes.",
      5: "Repertori ric, precís i idiomàtic, propi d'un C1 consolidat.",
    },
  },
};

/** Límite duro de palabras por texto enviado a corrección. */
export const MAX_WORDS_PER_TEXT = 1200;

export const GRAMMAR_TOPIC_LABELS: Record<GrammarTopic, { ca: string; es: string }> = {
  pronoms_febles: { ca: "Pronoms febles", es: "Pronombres débiles" },
  preposicions: { ca: "Preposicions", es: "Preposiciones" },
  accentuacio: { ca: "Accentuació", es: "Acentuación" },
  sibilants: { ca: "Sibilants (s/ss/c/ç/z)", es: "Sibilantes (s/ss/c/ç/z)" },
  b_v: { ca: "B / V", es: "B / V" },
  g_j: { ca: "G / J", es: "G / J" },
  concordanca: { ca: "Concordança", es: "Concordancia" },
  barbarismes: { ca: "Barbarismes", es: "Barbarismos" },
  lexic: { ca: "Lèxic", es: "Léxico" },
};

export function certifiersForVariety(variety: Variety): CertifierConfig[] {
  return Object.values(CERTIFIERS).filter((c) => c.varieties.includes(variety));
}

export function isCertifierValidForVariety(certifier: string, variety: Variety): boolean {
  return CERTIFIERS[certifier]?.varieties.includes(variety) ?? false;
}
