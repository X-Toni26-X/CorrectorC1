// TODO: revisar amb un professional. Esborrany de termes i condicions.
import { LegalPage } from "@/components/legal-page";
import { FREE_CORRECTIONS, FREE_GRAMMAR_QUESTIONS } from "@/lib/plans";

export const metadata = { title: "Termes i condicions — Apte" };

export default function TermsPage() {
  return (
    <LegalPage title="Termes i condicions" updated="Esborrany. Última actualització: desembre de 2026">
      <h2>1. Objecte</h2>
      <p>
        Apte és una eina en línia per a practicar l&apos;expressió escrita del nivell C1 de valencià i de català
        amb correccions generades per intel·ligència artificial.
      </p>

      <h2>2. Eina independent i nota orientativa</h2>
      <p>
        Apte és una eina independent, sense relació amb la JQCV, la Generalitat ni cap organisme certificador.
        Les notes i els resultats («apte» o «no apte») són estimacions orientatives i no tenen cap validesa oficial. La IA
        pot cometre errors: revisa sempre les correccions amb criteri propi.
      </p>

      <h2>3. Compte d&apos;usuari</h2>
      <p>Has de facilitar una adreça electrònica vàlida i fer un ús personal del compte. No pots compartir-lo.</p>

      <h2>4. Plans i pagaments</h2>
      <ul>
        <li>Pla gratuït: {FREE_CORRECTIONS} correccions i {FREE_GRAMMAR_QUESTIONS} preguntes de gramàtica en total.</li>
        <li>Pla premium: 9,99 € al mes (IVA inclòs), amb correccions il·limitades subjectes a un límit antiabús de 30 al dia i tests il·limitats.</li>
        <li>La subscripció es renova automàticament cada mes i la pots cancel·lar en qualsevol moment des del portal de pagaments; continuaràs tenint accés fins al final del període pagat.</li>
        <li>
          Dret de desistiment: en contractar el pla premium sol·licites l&apos;inici immediat del servei i acceptes que,
          una vegada començat, es pot perdre el dret de desistiment en els termes de l&apos;art. 103 del Text refós de la
          Llei general per a la defensa dels consumidors i usuaris.
        </li>
      </ul>

      <h2>5. Ús acceptable</h2>
      <p>
        No està permés intentar eludir els límits del servei, automatitzar peticions, enviar contingut il·legal ni
        intentar manipular el sistema de correcció.
      </p>

      <h2>6. Contingut</h2>
      <p>
        Els textos que escrius són teus. Ens concedeixes la llicència necessària per a processar-los amb la finalitat de
        prestar el servei. No s&apos;utilitzen per a entrenar models d&apos;IA.
      </p>

      <h2>7. Responsabilitat</h2>
      <p>
        El servei es presta «tal com és». No garantim la superació de cap prova oficial ni l&apos;absència d&apos;errors en
        les correccions.
      </p>

      <h2>8. Llei aplicable</h2>
      <p>Aquests termes es regeixen per la legislació espanyola. [Completar amb el fur competent i les dades del titular.]</p>
    </LegalPage>
  );
}
