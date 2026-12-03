// TODO: revisar amb un professional. Esborrany de política de privacitat adaptat al RGPD.
import { LegalPage } from "@/components/legal-page";

export const metadata = { title: "Política de privacitat — CorrectorC1" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Política de privacitat" updated="Esborrany. Última actualització: desembre de 2026">
      <p>
        Aquesta política explica com tractem les dades personals a CorrectorC1, d&apos;acord amb el Reglament (UE) 2016/679
        (RGPD) i la Llei orgànica 3/2018 de protecció de dades personals i garantia dels drets digitals (LOPDGDD).
      </p>

      <h2>1. Responsable del tractament</h2>
      <p>[Nom o raó social], amb NIF [—] i domicili a [—]. Contacte per a qüestions de privacitat: [correu electrònic].</p>

      <h2>2. Dades que tractem</h2>
      <ul>
        <li>Dades de compte: adreça electrònica i, si entres amb Google, el nom i l&apos;identificador que Google ens facilita.</li>
        <li>Contingut que generes: les redaccions que escrius, les correccions, els resultats dels tests i les preferències (varietat, certificadora, idioma).</li>
        <li>Dades de subscripció: identificadors de client i de subscripció de Stripe i l&apos;estat del pagament. No guardem les dades de la targeta.</li>
        <li>Dades tècniques mínimes necessàries per a mantindre la sessió i la seguretat del servei.</li>
      </ul>

      <h2>3. Finalitats i base jurídica</h2>
      <ul>
        <li>Prestar el servei de correcció i entrenament (execució del contracte, art. 6.1.b RGPD).</li>
        <li>Gestionar la subscripció i la facturació (execució del contracte i obligacions legals, art. 6.1.b i 6.1.c).</li>
        <li>Prevenir abusos i garantir la seguretat (interés legítim, art. 6.1.f).</li>
      </ul>

      <h2>4. Processament amb intel·ligència artificial</h2>
      <p>
        Per a generar enunciats i corregir les redaccions, els textos que envies es processen amb un proveïdor d&apos;IA
        (Anthropic, PBC) que actua com a encarregat del tractament. Els textos s&apos;envien només per a obtindre la
        correcció i <strong>no s&apos;utilitzen per a entrenar models d&apos;IA</strong>. No inclogues dades personals
        sensibles en les redaccions.
      </p>

      <h2>5. Encarregats del tractament i transferències</h2>
      <ul>
        <li>Supabase (allotjament de la base de dades i autenticació).</li>
        <li>Vercel (allotjament de l&apos;aplicació).</li>
        <li>Anthropic (processament de textos amb IA).</li>
        <li>Stripe (pagaments).</li>
      </ul>
      <p>
        Alguns d&apos;aquests proveïdors poden tractar dades fora de l&apos;Espai Econòmic Europeu. En aquests casos, les
        transferències s&apos;emparen en clàusules contractuals tipus de la Comissió Europea o en el Marc de Privacitat de
        Dades UE-EUA, segons corresponga.
      </p>

      <h2>6. Conservació</h2>
      <p>
        Conservem les dades mentre el compte estiga actiu. Si esborres el compte des de la pàgina «Compte», s&apos;eliminen
        immediatament el perfil, les redaccions, les correccions i les respostes. Les dades de facturació es conserven
        el temps que exigeix la legislació fiscal.
      </p>

      <h2>7. Drets</h2>
      <p>
        Pots exercir els drets d&apos;accés, rectificació, supressió, oposició, limitació i portabilitat escrivint a
        [correu electrònic]. També pots presentar una reclamació davant l&apos;Agència Espanyola de Protecció de Dades
        (www.aepd.es).
      </p>
    </LegalPage>
  );
}
