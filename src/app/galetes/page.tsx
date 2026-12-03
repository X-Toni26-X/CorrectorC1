// TODO: revisar amb un professional. Esborrany de política de galetes.
import { LegalPage } from "@/components/legal-page";

export const metadata = { title: "Política de galetes — CorrectorC1" };

export default function CookiesPage() {
  return (
    <LegalPage title="Política de galetes" updated="Esborrany. Última actualització: desembre de 2026">
      <p>
        CorrectorC1 només utilitza galetes tècniques necessàries per al funcionament del servei. No utilitzem galetes
        d&apos;analítica ni de publicitat, per la qual cosa no cal el teu consentiment (art. 22.2 de la LSSI).
      </p>

      <h2>Galetes que utilitzem</h2>
      <ul>
        <li><strong>sb-*</strong> (Supabase): mantenen la sessió iniciada. Durada: la de la sessió.</li>
        <li><strong>ui_lang</strong>: recorda l&apos;idioma de la interfície. Durada: 1 any.</li>
        <li><strong>variety</strong>: recorda la varietat lingüística triada. Durada: 1 any.</li>
        <li><strong>demo_session</strong>: només en el mode local de desenvolupament.</li>
      </ul>

      <h2>Emmagatzematge local</h2>
      <p>
        L&apos;editor guarda l&apos;esborrany de la redacció en l&apos;emmagatzematge local del navegador (localStorage)
        perquè no el perdes si tanques la pestanya. Aquesta informació no s&apos;envia als nostres servidors fins que
        envies el text a corregir.
      </p>

      <h2>Pagaments</h2>
      <p>
        Quan accedixes al pagament o al portal de client, la pàgina és de Stripe, que pot utilitzar les seues pròpies
        galetes segons la seua política.
      </p>
    </LegalPage>
  );
}
