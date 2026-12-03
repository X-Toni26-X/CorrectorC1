import type { GrammarTopic, TaskType } from "@/config/exams";
import type { GeneratedTask, GrammarQuestionInput } from "@/lib/schemas";

/**
 * Datos de ejemplo en valenciano para el modo simulación (MOCK_AI=true o sin
 * clave de Anthropic). Son textos originales escritos para esta app.
 */

export const MOCK_SOURCE_TEXT = `Diversos estudis publicats en els últims anys alerten que els adolescents dormen molt menys del que necessiten. Segons els especialistes en medicina del son, una persona d'entre 13 i 18 anys hauria de dormir entre huit i deu hores cada nit; tanmateix, la majoria no arriba a les set hores entre setmana. Les causes d'aquest dèficit són diverses i s'entrellacen.

En primer lloc, hi ha un factor biològic. Durant l'adolescència, el rellotge intern es desplaça i el cos comença a segregar melatonina, l'hormona que induïx la son, més tard que en la infància. Això fa que els joves tinguen dificultats per a adormir-se abans de mitjanit, encara que se'n vagen al llit d'hora.

En segon lloc, els hàbits actuals agreugen el problema. L'ús de mòbils i tauletes fins a altes hores de la nit no sols retarda el moment d'anar a dormir, sinó que la llum blava de les pantalles inhibix la producció de melatonina. A més, les xarxes socials generen una sensació d'urgència que dificulta desconnectar.

Finalment, els horaris escolars no tenen en compte aquesta realitat. En molts centres les classes comencen a les huit del matí, de manera que els alumnes s'han d'alçar quan el seu cos encara necessita descansar.

Les conseqüències d'aquesta falta de son són preocupants: disminució del rendiment acadèmic, problemes d'atenció i de memòria, més irritabilitat i, a llarg termini, un risc més alt de patir ansietat, depressió o obesitat.

Per això, els experts proposen actuar en diversos fronts. D'una banda, recomanen retardar l'inici de les classes almenys mitja hora, una mesura que ja s'ha aplicat amb èxit en alguns països. De l'altra, insistixen en la necessitat d'educar en hàbits saludables: deixar les pantalles una hora abans de dormir, mantindre horaris regulars també el cap de setmana i reservar el dormitori per al descans. Les famílies i els centres, conclouen, han de col·laborar perquè el son deixe de ser l'assignatura pendent dels adolescents.`;

export const MOCK_TASKS: Record<TaskType, GeneratedTask[]> = {
  carta_formal: [
    {
      title: "Supressió d'una línia d'autobús",
      instructions:
        "Vosté forma part de l'associació de veïns del seu barri. L'Ajuntament ha suprimit la línia d'autobús que connectava el barri amb el centre de salut i amb el mercat municipal. Escriga una carta a la regidora de Mobilitat en què:\n\n- expose el problema i les conseqüències que té per al veïnat;\n- manifeste de manera argumentada la seua disconformitat amb la mesura;\n- propose almenys dues solucions alternatives.\n\nRecorde que ha de mantindre un registre formal i respectar les convencions de la carta.",
      recipient: "Regidora de Mobilitat de l'Ajuntament",
      register: "formal",
      source_text: null,
    },
    {
      title: "Un certificat que no arriba",
      instructions:
        "Fa tres mesos que va acabar un curs de formació en línia organitzat per una entitat pública i encara no ha rebut el certificat. Escriga un correu electrònic a la direcció de l'entitat en què:\n\n- explique la situació i les gestions que ja ha fet;\n- indique per què necessita el certificat amb urgència;\n- sol·licite una solució i un termini concret.",
      recipient: "Direcció de l'entitat de formació",
      register: "formal",
      source_text: null,
    },
  ],
  carta_informal: [
    {
      title: "Una visita inesperada",
      instructions:
        "Una amiga que viu a l'estranger li ha escrit per a dir-li que vol vindre a passar uns dies a la seua ciutat i li demana consell. Escriga-li un correu en què:\n\n- li mostre l'alegria que li fa la visita;\n- li propose un pla per a tres dies;\n- li explique què ha de portar i com pot arribar fins a sa casa.",
      recipient: "Una amiga que viu a l'estranger",
      register: "informal",
      source_text: null,
    },
    {
      title: "Ànims per a les oposicions",
      instructions:
        "Un company de feina amb qui té molta confiança dubta si presentar-se a les oposicions de l'any que ve. Escriga-li un correu en què:\n\n- li expresse el seu suport;\n- li conte la seua experiència preparant el C1;\n- li done consells pràctics per a organitzar-se l'estudi.",
      recipient: "Un company de feina de confiança",
      register: "informal",
      source_text: null,
    },
  ],
  article_opinio: [
    {
      title: "Mòbils als centres educatius",
      instructions:
        "La revista digital del seu municipi obri una secció d'opinió sobre la proposta de prohibir l'ús del telèfon mòbil en tots els centres educatius. Escriga un article d'opinió en què:\n\n- presente el debat;\n- expresse i argumente la seua postura;\n- tinga en compte almenys un argument contrari;\n- acabe amb una conclusió clara.\n\nPose-li un títol a l'article.",
      recipient: "Lectors de la revista digital municipal",
      register: "formal",
      source_text: null,
    },
  ],
  informe: [
    {
      title: "L'ús de la biblioteca municipal",
      instructions:
        "Vosté treballa en el servei de biblioteques municipals. La Comissió de Cultura li demana un informe sobre l'ús de la biblioteca durant l'últim any. Disposa d'aquestes dades:\n\n- augment del 12 % de persones usuàries;\n- increment de joves de 14 a 18 anys en època d'exàmens;\n- préstec de llibres en paper estable i préstec de llibres electrònics amb un augment del 35 %;\n- queixes per falta de places d'estudi i per l'horari de vesprada.\n\nRedacte l'informe amb aquests apartats: objecte, anàlisi de les dades, valoració i propostes de millora.",
      recipient: "Comissió de Cultura de l'Ajuntament",
      register: "formal",
      source_text: null,
    },
  ],
  text_argumentatiu: [
    {
      title: "La setmana laboral de quatre dies",
      instructions:
        "Un grup de treball de la seua localitat proposa implantar la setmana laboral de quatre dies en l'administració local. Escriga un text argumentatiu en què:\n\n- presente la qüestió;\n- defense una postura a favor o en contra amb almenys tres arguments;\n- referte un argument de la postura contrària;\n- tanque el text amb una conclusió.",
      recipient: "Públic general (text per a un fòrum ciutadà)",
      register: "formal",
      source_text: null,
    },
  ],
  resum: [
    {
      title: "La son dels adolescents",
      instructions:
        "Llija el text següent sobre la son dels adolescents i redacte'n un resum. Ha de recollir les idees principals amb paraules pròpies, sense copiar frases senceres i sense afegir opinions personals.",
      recipient: "Tribunal de la prova",
      register: "neutre",
      source_text: MOCK_SOURCE_TEXT,
    },
  ],
};

export const MOCK_IMPROVED_VERSIONS: Record<TaskType, string> = {
  carta_formal: `Benvolguda senyora regidora:

Em dirigisc a vosté, en nom de l'associació de veïns del barri de la Font, per a manifestar la nostra preocupació per la supressió de la línia d'autobús que fins ara connectava el barri amb el centre de salut i amb el mercat municipal.

Des que es va aplicar aquesta mesura, el passat mes de setembre, moltes persones grans han de caminar més de vint minuts per a anar al metge o depenen de familiars per a fer la compra. A més, els estudiants que es desplaçaven a l'institut han vist com el trajecte s'allargava considerablement, la qual cosa ha repercutit en la seua puntualitat.

Entenem que l'Ajuntament haja de reorganitzar el servei per raons pressupostàries; tanmateix, considerem que cal tindre en compte l'impacte social de cada decisió. Per això, li proposem tres mesures: recuperar la línia en horari de matí, almenys de dilluns a divendres; establir un servei de bus a demanda per a les persones amb mobilitat reduïda, i obrir un procés de consulta veïnal abans de qualsevol canvi futur.

Confiem que tindrà en consideració aquestes propostes i quedem a la seua disposició per a concertar una reunió quan li vaja bé.

Atentament,

Marta Ferrer i Llopis
Presidenta de l'Associació de Veïns del barri de la Font`,

  carta_informal: `Hola, Pau:

Quant de temps sense saber res de tu! Et pense molt sovint, sobretot ara que s'acosta el Nadal i recorde aquells sopars interminables al pis d'estudiants.

T'escric perquè tinc notícies importants: el mes que ve em mude a Castelló. M'han oferit una plaça d'interina en un institut i, encara que al principi dubtava, finalment he decidit acceptar-la. Serà un canvi gran, però tinc moltes ganes d'encetar aquesta etapa i, a més, estaré més prop de la mar, que ja saps que és la meua debilitat.

El problema és que el pis nou necessita una bona mà de pintura i jo, com bé saps, no tinc gens de traça amb aquestes coses. Què et semblaria vindre el primer cap de setmana de gener? Jo pose el menjar i la beguda, i tu, la teua habilitat amb la brotxa. Després podríem passejar pel port i sopar en algun restaurant de la platja, com en els vells temps.

Per cert, com et va la feina nova? L'última vegada que parlàrem estaves una mica estressat amb tants projectes. Espere que ara tot vaja millor i que trobes temps per a descansar.

Escriu-me quan pugues i digues-me si et va bé la data. Tinc moltes ganes de veure't!

Una abraçada ben forta,

Laia`,

  article_opinio: `Mòbils a l'aula: prohibir no és educar

Fa unes setmanes es va anunciar la prohibició dels telèfons mòbils en tots els centres educatius. La mesura ha sigut rebuda amb aplaudiments per una part de la comunitat educativa, que hi veu la solució als problemes de concentració i d'assetjament. Tanmateix, convé preguntar-se si prohibir equival a educar.

És innegable que l'ús descontrolat de les pantalles té conseqüències negatives: dificulta l'atenció, reduïx les hores de son i, en alguns casos, facilita conductes d'assetjament que traspassen les parets de l'escola. Ara bé, els nostres alumnes viuran en un món digital, i l'escola és precisament el lloc on haurien d'aprendre a fer-ne un ús crític i responsable.

Si expulsem el mòbil de les aules, deixem aquesta tasca en mans de les famílies, que sovint no disposen de recursos ni de temps per a assumir-la. Per contra, si l'integrem amb normes clares, el podem convertir en una eina d'aprenentatge: per a contrastar informacions, per a crear continguts o per a detectar notícies falses.

Per tot això, crec que la solució no passa per una prohibició general, sinó per un pacte en cada centre que concrete quan, com i per a què es pot utilitzar el telèfon. Educar en l'autocontrol és més difícil que prohibir, però és l'única manera de preparar els joves per al món que els espera.`,

  informe: `INFORME SOBRE L'ÚS DE LA BIBLIOTECA MUNICIPAL

Destinatari: Comissió de Cultura de l'Ajuntament
Elaborat per: Servei de Biblioteques

1. Objecte
Aquest informe analitza l'evolució de l'ús de la biblioteca municipal durant l'últim any i proposa mesures per a millorar-ne el servei.

2. Anàlisi de les dades
Durant el període analitzat, el nombre de persones usuàries ha augmentat un 12 % respecte de l'any anterior. L'increment es concentra en la franja de 14 a 18 anys, especialment en època d'exàmens. El préstec de llibres en paper s'ha mantingut estable, mentre que el de llibres electrònics ha crescut un 35 %. D'altra banda, les enquestes revelen dues queixes recurrents: la falta de places d'estudi i un horari de vesprada insuficient.

3. Valoració
Les dades indiquen que la biblioteca s'ha consolidat com a espai d'estudi per al jovent, però també que la infraestructura actual no pot absorbir la demanda en els períodes de més afluència.

4. Propostes de millora
a) Ampliar l'horari fins a les deu de la nit durant els períodes d'exàmens.
b) Habilitar la sala polivalent com a sala d'estudi addicional.
c) Incrementar el pressupost destinat a llicències de llibres electrònics.

5. Conclusió
L'aplicació d'aquestes mesures permetria respondre a les necessitats detectades amb un cost moderat i reforçaria el paper de la biblioteca com a servei públic de referència.`,

  text_argumentatiu: `La setmana de quatre dies: una oportunitat per a l'administració

La proposta d'implantar la setmana laboral de quatre dies en l'administració local ha generat un debat intens. Al meu parer, es tracta d'una mesura positiva, sempre que s'aplique de manera progressiva i amb una avaluació rigorosa.

En primer lloc, diverses experiències pilot han demostrat que la reducció de jornada no implica necessàriament una disminució de la productivitat. Quan el temps de treball es concentra, les reunions s'escurcen i les tasques es planifiquen millor.

En segon lloc, la mesura afavoriria la conciliació de la vida laboral i familiar, una de les demandes més reiterades de les plantilles. Un dia lliure addicional permet atendre responsabilitats familiars sense haver de recórrer a permisos.

En tercer lloc, reduiria els desplaçaments i, per tant, les emissions contaminants i el consum energètic dels edificis públics.

Hi ha qui argumenta que la ciutadania en patiria les conseqüències, perquè l'atenció al públic es reduiria. Ara bé, aquest risc es pot evitar amb torns rotatius i amb la consolidació de l'administració electrònica, que ja permet fer la majoria de tràmits sense presencialitat.

En definitiva, la setmana de quatre dies pot fer l'administració més eficient i més atractiva per al talent, sempre que garantisca la qualitat del servei.`,

  resum: `El text exposa que els adolescents dormen menys hores de les que necessiten i n'analitza les causes, les conseqüències i les possibles solucions.

Segons els especialistes, els joves haurien de dormir entre huit i deu hores, però la majoria no arriba a set. Aquest dèficit s'explica per tres factors: el canvi biològic que retarda la son durant l'adolescència, l'ús de pantalles a la nit, que n'endarrerix l'inici, i uns horaris escolars que obliguen a alçar-se massa d'hora.

La falta de descans repercutix en el rendiment acadèmic, en l'atenció i en l'estat d'ànim, i augmenta el risc de patir trastorns com l'ansietat o l'obesitat.

Com a solució, els experts proposen endarrerir l'inici de les classes i fomentar hàbits saludables amb la col·laboració de les famílies i dels centres educatius.`,
};

/** Texto de ejemplo con errores típicos, usado en la demo de la página principal. */
export const MOCK_DEMO_STUDENT_TEXT = `Benvolguda senyora regidora:

Li escric desde l'associació de veïns per queixar-me de la supresió de la línia d'autobús. Bueno, la veritat es que molta gent major té que caminar mes de vint minuts per anar al metge.

A més, lo que més ens preocupa són els estudiants, que ara arriben tard al institut. Entonces, li demanem que torne a posar la línia, almenys pel matí, i que ens tinga en compte abans de fer canvis.

Esperant la seua resposta, un saludo.`;

export const MOCK_GRAMMAR_QUESTIONS: Record<GrammarTopic, GrammarQuestionInput[]> = {
  pronoms_febles: [
    {
      question: "Tria la substitució correcta de «a la directora» en: «Hem enviat l'informe a la directora.»",
      options: ["Li hem enviat l'informe.", "La hem enviat l'informe.", "L'hem enviat l'informe."],
      correct_answer: "Li hem enviat l'informe.",
      explanation: "«A la directora» és complement indirecte: es substituïx per «li», no per «la».",
    },
    {
      question: "Completa: «De pa, ja ___hem comprat prou.»",
      options: ["n'", "l'", "en", "hi"],
      correct_answer: "n'",
      explanation: "El complement partitiu «de pa» es substituïx per «en», que s'apostrofa davant de vocal o h: «n'hem comprat».",
    },
    {
      question: "Completa amb el pronom adequat: «Les pomes? ___ al mercat, per favor.»",
      options: ["Compra-les", "Compra'ls", "Compra-la"],
      correct_answer: "Compra-les",
      explanation: "El complement directe femení plural «les pomes» es representa amb «les»: «compra-les».",
    },
  ],
  preposicions: [
    {
      question: "Tria l'opció correcta:",
      options: ["Estic content de que hages aprovat.", "Estic content que hages aprovat.", "Estic content en que hages aprovat."],
      correct_answer: "Estic content que hages aprovat.",
      explanation: "Davant de la conjunció «que», les preposicions àtones «a», «en» i «de» cauen.",
    },
    {
      question: "Escriu la preposició que falta: «L'oficina obri ___ les nou del matí.»",
      options: [],
      correct_answer: "a",
      explanation: "Per a indicar l'hora s'usa la preposició «a»: «a les nou».",
    },
    {
      question: "Tria l'opció correcta: «Confie ___ la seua professionalitat.»",
      options: ["en", "amb", "de"],
      correct_answer: "en",
      explanation: "El verb «confiar» regix la preposició «en»: «confiar en algú o en alguna cosa».",
    },
  ],
  accentuacio: [
    {
      question: "Quina d'aquestes paraules ha de dur accent gràfic?",
      options: ["examen", "telefon", "virus", "carrer"],
      correct_answer: "telefon",
      explanation: "«Telèfon» és una paraula esdrúixola i les esdrúixoles sempre s'accentuen.",
    },
    {
      question: "Escriu correctament la paraula «pais» (estat, nació).",
      options: [],
      correct_answer: "país",
      explanation: "«País» porta accent per a indicar que la i és tònica i no forma diftong.",
    },
    {
      question: "Tria la forma adequada: «La ___ del camió era excessiva.»",
      options: ["càrrega", "cárrega", "carregà"],
      correct_answer: "càrrega",
      explanation: "«Càrrega» és esdrúixola i la a tònica és oberta: s'escriu amb accent greu.",
    },
  ],
  sibilants: [
    {
      question: "Quina paraula està ben escrita?",
      options: ["pressupost", "presupost", "pressuport"],
      correct_answer: "pressupost",
      explanation: "Entre vocals, la essa sorda s'escriu amb ss: «pressupost».",
    },
    {
      question: "Tria la forma correcta:",
      options: ["organització", "organisació", "organizació"],
      correct_answer: "organització",
      explanation: "El sufix és «-ització», amb tz: «organització».",
    },
    {
      question: "Tria la forma correcta:",
      options: ["preciós", "precios", "pressiós"],
      correct_answer: "preciós",
      explanation: "«Preciós» s'escriu amb c davant de i i porta accent perquè és aguda acabada en -s.",
    },
  ],
  b_v: [
    {
      question: "Tria la forma correcta:",
      options: ["advocat", "abogat", "avogat"],
      correct_answer: "advocat",
      explanation: "«Advocat» s'escriu amb d i v, com en llatí «advocatus».",
    },
    {
      question: "Tria la forma correcta:",
      options: ["haver", "haber", "aver"],
      correct_answer: "haver",
      explanation: "El verb auxiliar s'escriu amb h i v: «haver».",
    },
    {
      question: "Tria la forma correcta:",
      options: ["govern", "gobern", "govérn"],
      correct_answer: "govern",
      explanation: "«Govern» s'escriu amb v i sense accent (aguda acabada en -n precedida de consonant).",
    },
  ],
  g_j: [
    {
      question: "Tria la forma correcta:",
      options: ["viatjar", "viajar", "viatgar"],
      correct_answer: "viatjar",
      explanation: "Davant de a, o, u, el so africat s'escriu tj: «viatjar», però «viatge».",
    },
    {
      question: "Tria la forma correcta:",
      options: ["jove", "gove", "jóve"],
      correct_answer: "jove",
      explanation: "Davant de o s'escriu j: «jove».",
    },
    {
      question: "Tria la forma correcta:",
      options: ["menjar", "mengar", "menyar"],
      correct_answer: "menjar",
      explanation: "Davant de a s'escriu j: «menjar»; davant de e/i s'escriu g: «menge».",
    },
  ],
  concordanca: [
    {
      question: "Tria l'opció correcta:",
      options: ["Les dades indiquen una millora.", "Els dades indiquen una millora."],
      correct_answer: "Les dades indiquen una millora.",
      explanation: "«Dada» és un substantiu femení: «les dades».",
    },
    {
      question: "Tria l'opció correcta en registre formal:",
      options: ["La gent estava molt contenta.", "La gent estaven molt contents."],
      correct_answer: "La gent estava molt contenta.",
      explanation: "«Gent» és un col·lectiu femení singular i el verb concorda en singular.",
    },
    {
      question: "Tria l'opció correcta:",
      options: ["Les postres eren boníssimes.", "Els postres eren boníssims."],
      correct_answer: "Les postres eren boníssimes.",
      explanation: "«Postres» és un substantiu femení plural: «les postres».",
    },
  ],
  barbarismes: [
    {
      question: "Substituïx el castellanisme: «Bueno, ja en parlarem.»",
      options: ["Bé, ja en parlarem.", "Bueno, ja en parlarem.", "Bono, ja en parlarem."],
      correct_answer: "Bé, ja en parlarem.",
      explanation: "«Bueno» és un castellanisme; com a marcador discursiu s'usa «bé» o «bo».",
    },
    {
      question: "Quina és la forma correcta?",
      options: ["He d'entregar el treball divendres.", "Tinc que entregar el treball divendres.", "Hi ha que entregar el treball divendres."],
      correct_answer: "He d'entregar el treball divendres.",
      explanation: "L'obligació s'expressa amb «haver de» + infinitiu, no amb «tindre que».",
    },
    {
      question: "Tria l'opció correcta: «Em vaig ___ de la notícia per la ràdio.»",
      options: ["assabentar", "enterar", "entendre"],
      correct_answer: "assabentar",
      explanation: "«Enterar-se» és un castellanisme; la forma genuïna és «assabentar-se».",
    },
  ],
  lexic: [
    {
      question: "Quin és el sinònim més precís de «esbrinar»?",
      options: ["descobrir", "aconseguir", "explicar"],
      correct_answer: "descobrir",
      explanation: "«Esbrinar» vol dir arribar a saber una cosa investigant: «descobrir».",
    },
    {
      question: "Tria la paraula adequada: «Cal presentar la sol·licitud abans que acabe el ___.»",
      options: ["termini", "plaç", "plazo"],
      correct_answer: "termini",
      explanation: "El període de temps per a fer un tràmit és el «termini».",
    },
    {
      question: "Quina paraula equival a «tindre en compte»?",
      options: ["considerar", "comptar", "contar"],
      correct_answer: "considerar",
      explanation: "«Tindre en compte» vol dir «considerar» alguna cosa.",
    },
  ],
};
