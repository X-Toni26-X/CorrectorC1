# Apte (CorrectorC1)

Corrector con IA para preparar la expresión escrita del certificado **C1 de valenciano y de catalán** (variedades valenciana/AVL, catalán central/IEC y catalán de las Illes Balears/IEC).

El usuario elige variedad, certificadora y tipo de tarea; la app genera un enunciado original en el formato de la prueba; el usuario escribe con contador de palabras y temporizador; la app corrige con cinco criterios de nivel C1, resalta los errores en el texto, propone una versión modelo y guarda la evolución y los errores recurrentes. Incluye un módulo de entrenamiento de gramática y léxico.

> Eina independent, sense relació amb la JQCV, la Generalitat ni cap organisme certificador. La nota es orientativa y no oficial.

Stack: Next.js 16 (App Router) · TypeScript estricto · Tailwind CSS 4 · Supabase (Auth + Postgres con RLS) · Stripe · API de Anthropic (`@anthropic-ai/sdk`) · Zod · Vitest.

---

## 1. Arrancar en local en modo simulación (un solo comando)

Requisitos: Node.js 20.9 o superior.

```bash
npm install && npm run dev
```

Abre <http://localhost:3000>. Sin ningún archivo `.env.local`:

- **Modo simulación de IA**: los enunciados, las correcciones y las preguntas son datos de ejemplo realistas en valenciano (sin coste). También se activa con `MOCK_AI=true` aunque haya clave.
- **Modo local de datos**: sin Supabase, `/login` muestra el botón «Entra amb l'usuari de demostració» y los datos se guardan en `.data/local-db.json`. El usuario de demostración es administrador, para poder probar `/admin/preguntes`.
- **Stripe simulado**: sin claves de Stripe, en desarrollo aparece un botón «Activa premium de prova» en `/preus`, `/compte` y en el muro de pago.

Para empezar de cero, borra la carpeta `.data/`.

### Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run lint` | ESLint |
| `npm test` | Pruebas unitarias (Vitest) |
| `npm run typecheck` | Genera los tipos de rutas y ejecuta `tsc` |
| `npm run generate:grammar -- --variety=valencia --topic=pronoms_febles --count=10` | Genera preguntas de gramática en estado `pending` (`--variety=all`, `--topic=all`, `--dry-run`) |

---

## 2. Variables de entorno

Copia `.env.example` a `.env.local`. Resumen:

| Variable | Uso |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL pública (enlaces mágicos, Stripe). `http://localhost:3000` en local |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Proyecto de Supabase (públicas por diseño) |
| `SUPABASE_SERVICE_ROLE_KEY` | Solo servidor: webhook, contador, preguntas, borrado de cuenta |
| `ANTHROPIC_API_KEY` | Clave de la API de Anthropic |
| `ANTHROPIC_MODEL_CORRECTION` | Modelo de corrección (por defecto `claude-sonnet-5-5`) |
| `ANTHROPIC_MODEL_GENERATION` | Modelo de enunciados y tests (por defecto `claude-haiku-5-5`) |
| `MOCK_AI` | `true` fuerza el modo simulación |
| `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_ID` | Suscripción |
| `ADMIN_EMAILS` | Emails (separados por comas) con acceso a `/admin/preguntes` |

Las tres variables de Supabase deben estar definidas para salir del modo local. Ninguna clave secreta llega al cliente: todas las llamadas a Anthropic, Stripe y al service role de Supabase se hacen en rutas de servidor.

---

## 3. Supabase

1. Crea un proyecto en <https://supabase.com> (región UE recomendada por el RGPD).
2. **Aplica las migraciones** de `supabase/migrations/`, en orden: `20261203000000_initial_schema.sql` y `20261203010000_api_grants.sql` (permisos explícitos; los proyectos nuevos de Supabase no los conceden por defecto y sin ellos todo falla con «permission denied»):
   - Opción A (rápida): *SQL Editor → New query*, pega cada archivo y ejecútalo.
   - Opción B (Supabase CLI):
     ```bash
     npx supabase login
     ```
     ```bash
     npx supabase link --project-ref TU_PROJECT_REF
     ```
     ```bash
     npx supabase db push
     ```
   La migración crea las tablas `profiles`, `tasks`, `submissions`, `grammar_questions` y `grammar_answers`, activa RLS en todas, añade las políticas (cada usuario solo lee y escribe lo suyo; las preguntas aprobadas las lee cualquier usuario autenticado), el trigger que crea el perfil al registrarse y la función `increment_free_corrections`.
3. **Auth → URL Configuration**: *Site URL* = tu `NEXT_PUBLIC_SITE_URL`; en *Redirect URLs* añade `http://localhost:3000/auth/callback` y `https://TU_DOMINIO/auth/callback`.
4. **Auth → Providers**:
   - *Email*: activado (enlace mágico). Para producción configura un SMTP propio en *Auth → SMTP Settings*.
   - *Google*: crea un cliente OAuth en Google Cloud Console (tipo «Aplicación web») con la URI de redirección `https://TU_PROJECT_REF.supabase.co/auth/v1/callback`, y pega el Client ID y el secret en Supabase. Después añade `GOOGLE_AUTH_ENABLED=true` en las variables de entorno: sin ella el botón de Google no se muestra.
5. Copia en `.env.local` la URL, la `anon key` y la `service_role key` (*Project Settings → API*).

---

## 4. Anthropic

1. Crea una clave en la Claude Console y ponla en `ANTHROPIC_API_KEY` con `MOCK_AI=false`.
2. Los modelos se configuran con `ANTHROPIC_MODEL_CORRECTION` y `ANTHROPIC_MODEL_GENERATION`.
3. Las llamadas usan salida estructurada (JSON Schema generado desde Zod), pensamiento adaptativo, `effort` medio para corregir y bajo para generar, y el *fallback* de servidor por defecto (`fallbacks: "default"`) por si el modelo rechaza una petición. Si la IA devuelve JSON inválido o que no supera la validación Zod, se reintenta una sola vez.

---

## 5. Stripe

1. En el panel de Stripe (modo test), crea un **producto** «CorrectorC1 Premium» con un **precio recurrente** de 9,99 EUR al mes. Copia el ID del precio (`price_...`) en `STRIPE_PRICE_ID`.
2. Copia la clave secreta (`sk_test_...`) en `STRIPE_SECRET_KEY` y la publicable en `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.
3. **Customer Portal**: *Settings → Billing → Customer portal*, actívalo y permite cancelar la suscripción y actualizar el método de pago.
4. **Webhook en local con Stripe CLI**:
   ```bash
   stripe login
   ```
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook --events checkout.session.completed,customer.subscription.updated,customer.subscription.deleted
   ```
   La CLI muestra un secreto `whsec_...`: ponlo en `STRIPE_WEBHOOK_SECRET` y reinicia `npm run dev`. Prueba el pago con la tarjeta `4242 4242 4242 4242`.
5. **Webhook en producción**: *Developers → Webhooks → Add endpoint* con la URL `https://TU_DOMINIO/api/stripe/webhook` y los eventos `checkout.session.completed`, `customer.subscription.updated` y `customer.subscription.deleted`. Usa su secreto de firma en `STRIPE_WEBHOOK_SECRET`.

Rutas: `/api/stripe/checkout` (crea la sesión de Checkout), `/api/stripe/portal` (abre el portal) y `/api/stripe/webhook` (verifica la firma y actualiza `plan`, `subscription_status`, `stripe_customer_id` y `stripe_subscription_id`).

---

## 6. Despliegue en Vercel

1. Sube el repositorio a GitHub e impórtalo en Vercel (framework detectado: Next.js).
2. En *Settings → Environment Variables* añade todas las variables de `.env.example` con los valores de producción (`NEXT_PUBLIC_SITE_URL=https://TU_DOMINIO`, `MOCK_AI=false`).
3. Despliega. Después:
   - añade `https://TU_DOMINIO/auth/callback` a las *Redirect URLs* de Supabase;
   - crea el webhook de producción de Stripe (sección 5).
4. Ninguna ruta fija `maxDuration`: se usa el límite por defecto del proyecto (300 s con Fluid Compute, suficiente para la corrección). Así todas las rutas comparten la misma configuración y Vercel puede agruparlas en una sola función, lo que necesita el modo demostración.

**Vista previa sin configurar nada**: si despliegas sin variables de entorno, la app arranca en modo demostración (IA simulada, usuario de demostración, premium de prueba). Los datos se guardan en el directorio temporal de la función de Vercel: se pierden con cada despliegue o reinicio y pueden no coincidir entre instancias. Es solo para enseñar la app.

En cuanto configures `ANTHROPIC_API_KEY` sin Supabase, el modo demostración se desactiva (para que nadie gaste tu crédito de IA con el usuario compartido), salvo `ALLOW_LOCAL_MODE=true`. Con Supabase configurado, el modo demostración no existe.

---

## 6 bis. Fase beta: lista de espera en lugar de cobrar

Con `BILLING_MODE=waitlist` (valor por defecto) la app no cobra: el plan Premium muestra el precio y un formulario de lista de espera con comentario opcional, y el muro de pago invita a apuntarse. Las altas se ven en `/admin/llista` (correos de `ADMIN_EMAILS`).

- Ajusta la generosidad de la beta con `FREE_CORRECTIONS` y `FREE_GRAMMAR_QUESTIONS`.
- Para empezar a cobrar: configura Stripe (sección 5), pon `BILLING_MODE=stripe` y vuelve a desplegar. La lista de espera sigue en la base de datos para avisar a los apuntados.
- Migración: `supabase/migrations/20261204000000_waitlist.sql`.

## 7. Estructura

```
src/
  app/                    Páginas (App Router) y rutas de API
    api/submissions/grade Corrección (núcleo)
    api/tasks/generate    Generación de enunciados
    api/grammar/*         Tests de gramática
    api/stripe/*          Checkout, portal y webhook
  config/exams.ts         Variedades, certificadoras, tareas, rangos, tiempos y criterios
  data/barbarismes.ts     Diccionario de barbarismos (104 entradas)
  i18n/ca.ts, es.ts       Textos de la interfaz
  lib/ai/                 Cliente de Anthropic, prompts, modo simulación
  lib/db/                 Repositorio (Supabase o almacén local)
  lib/                    Recuento de palabras, barbarismos, esquemas Zod, planes, etc.
  proxy.ts                Refresco de sesión y protección de rutas
supabase/migrations/      Migración SQL con RLS
scripts/generate-grammar.ts
tests/                    Vitest
```

---

## 8. Decisiones tomadas por mi cuenta

**Producto**

1. **Idioma de la interfaz**: dos archivos (`ca.ts` y `es.ts`). El archivo `ca` está escrito en formas comunes al valenciano y al catalán; el nombre de la lengua («valencià»/«català») se inserta según la variedad elegida. `ui_language` admite `ca` o `es`.
2. **Variedad y certificadora por defecto**: valenciano y JQCV. Al generar una tarea, la variedad y la certificadora elegidas se guardan como preferencia.
3. **Recuento de palabras**: cuenta como una palabra cada secuencia separada por espacios que contenga una letra o un dígito; las formas apostrofadas y con guion cuentan como una sola.
4. **Penalización por extensión** (sobre 10): hasta un 10 % fuera del rango, −0,5; hasta un 25 %, −1; hasta un 50 %, −2; más, −3. La calcula el servidor y se la comunica a la IA.
5. **Nota y resultado recalculados en código**: la nota global es (suma de criterios / 25 × 10) − penalización, y el resultado sigue la regla «apte si nota ≥ 5 y ningún criterio < 2». Así la regla es siempre la misma aunque el modelo se equivoque en la aritmética.
6. **Barbarismos**: se detectan con límites de palabra (no dentro de «equivalent» ni tras guion, como en «fer-lo que»), se prefieren las expresiones más largas y algunas entradas solo se aplican a ciertas variedades (por ejemplo, «mentira» es normativa en valenciano). Se resaltan con subrayado discontinuo además de los errores de la IA, porque pueden ser falsos positivos.
7. **Rangos y tiempos** por defecto: 200–250 palabras y 45 minutos para las tareas largas; 120–150 palabras y 30 minutos para el resumen. Todo está en `src/config/exams.ts` con `TODO: verificar amb la guia oficial`.
8. **Título del enunciado**: la tabla `tasks` no tiene columna de título; se guarda en la primera línea de `instructions`.
9. **Plan gratuito**: las 3 correcciones se controlan con `free_corrections_used`; las 30 preguntas, contando las filas de `grammar_answers` del usuario (los usuarios no pueden borrar respuestas). Sin correcciones disponibles no se generan más enunciados.
10. **Límite antiabuso premium**: 30 correcciones por día natural (UTC), contadas en la base de datos.
11. **Preguntas de gramática**: se sirven primero las aprobadas (evitando las ya respondidas). Si faltan, se genera un lote con IA, se sirve al usuario y se guarda como `pending`; se reutiliza cuando un administrador lo aprueba. El modo «test de mis errores recurrentes» calcula los errores en el servidor a partir del historial.
12. **Respuestas de gramática**: el cliente nunca recibe la respuesta correcta antes de contestar. Las preguntas de huecos admiten respuestas alternativas separadas por « | ».
13. **Evolución por criterio**: pequeños múltiplos (un gráfico por criterio, escala fija 0–5) con tooltip y vista en tabla, en lugar de un gráfico con cinco líneas superpuestas.
14. **Versión mejorada en simulación**: en modo simulación es un texto modelo fijo por tipo de tarea.

**Técnica**

15. **Modo local sin Supabase** (`.data/local-db.json` y usuario de demostración) para cumplir el «arranque con un solo comando». En producción se permite solo con IA simulada (vista previa gratuita en Vercel, datos en el directorio temporal) o con `ALLOW_LOCAL_MODE=true`.
16. **`cacheComponents` desactivado**: casi todas las páginas dependen de la sesión; se usa el renderizado dinámico clásico.
17. **Sin `next/font/google`**: fuentes del sistema, para no depender de descargas en el build.
18. **Columnas protegidas**: el usuario solo puede actualizar `variety`, `certifier` y `ui_language` de su perfil (privilegios por columna); el plan, Stripe y el contador solo los cambia el servidor con service role. El contador se incrementa con una función SQL atómica.
19. **Seguridad del prompt**: el texto del alumno va entre etiquetas `<redaccio_alumne>` y se eliminan del texto las etiquetas que podrían cerrarla; el prompt de sistema obliga a tratarlo como datos.
20. **Esquemas Zod dobles**: uno «wire» sin restricciones numéricas para la salida estructurada de la API y otro estricto (rangos, longitudes, cinco criterios únicos) antes de guardar.
21. **Límite de peticiones** en memoria por usuario y ruta (5 correcciones/min, 10 generaciones/min). En Vercel es por instancia; los límites de plan se controlan en la base de datos. Para un límite global, sustituir por Upstash Redis o similar.
22. **Borrado de cuenta**: cancela la suscripción de Stripe si existe y borra el usuario de `auth.users`; el resto se elimina en cascada.
23. **`Proxy`** (antes `middleware`) refresca la sesión de Supabase y redirige a `/login` en `/app`, `/compte` y `/admin`. El webhook de Stripe queda fuera del proxy.

---

## 9. Pendiente antes de publicar

- Revisar con un profesional los textos legales (`/privacitat`, `/termes`, `/galetes`), marcados con `TODO: revisar amb un professional`, y completar los datos del titular.
- Verificar con las guías oficiales los rangos, tiempos y criterios de `src/config/exams.ts`.
- Revisar con un filólogo las formas admitidas por variedad (`acceptedForms`) y el diccionario de barbarismos.
- Generar y aprobar un banco inicial de preguntas con `npm run generate:grammar`.
