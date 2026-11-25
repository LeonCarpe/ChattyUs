import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteLogo } from "@/components/site-logo";

export const metadata: Metadata = {
  title: "Privacidad",
  description: "Qué datos trata chattyUS y cómo ejercer tus derechos.",
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-[var(--color-rule)]">
        <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-6 md:px-12">
          <SiteLogo />
          <Link href="/" className="text-xs uppercase tracking-widest text-[var(--color-muted)] hover:text-[var(--color-ink)]">
            ← Inicio
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-grow flex-col gap-10 px-6 py-12 md:px-12 md:py-20">
        <p className="border-l-4 border-[var(--color-alarm)] bg-[var(--color-alarm-soft)] p-4 text-sm text-[var(--color-ink)]">
          BORRADOR pendiente de revisión por un profesional. Los datos entre corchetes deben completarse antes de
          publicar.
        </p>

        <header className="border-b border-[var(--color-rule)] pb-8">
          <h1 className="font-serif text-5xl leading-tight text-[var(--color-ink)]">Privacidad</h1>
        </header>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">1. Responsable</h2>
          <p>[NOMBRE O RAZÓN SOCIAL], [DOMICILIO], [EMAIL DE CONTACTO].</p>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">2. Datos que tratamos</h2>
          <p>chattyUS no pide registro ni guarda tus conversaciones en una base de datos. Lo que sí ocurre:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              El texto que escribes en el chat se envía a un proveedor de inteligencia artificial (Groq, con sede en
              Estados Unidos) para generar la respuesta.
            </li>
            <li>
              El alojamiento (Vercel) puede registrar datos técnicos, como la dirección IP, la fecha y las páginas
              visitadas, según su política.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">3. Recomendación</h2>
          <p>
            No escribas datos personales, de identidad o de salud en el chat. Las conversaciones no están pensadas para
            ello.
          </p>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">4. Finalidad y base legal</h2>
          <p>
            Los datos se tratan con fines de prestar el servicio que solicitas (artículo 6.1.b GDPR). Las conversaciones
            se envían a Groq para generar respuestas, pero no se almacenan en nuestros servidores.
          </p>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">5. Transferencias internacionales</h2>
          <p>
            Groq (proveedor de IA) está en Estados Unidos. Se aplican las Cláusulas Contractuales Estándar (SCC) del GDPR.
            Vercel (alojamiento) también puede procesar datos fuera de la UE según su política de privacidad.
          </p>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">6. Cookies y tecnologías de seguimiento</h2>
          <p>
            chattyUS no usa cookies propias para analítica ni seguimiento. El alojamiento (Vercel) puede registrar logs
            técnicos (IP, user-agent) según su política. No se activan trackers (GA, Sentry, etc.) sin tu consentimiento
            previo.
          </p>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">7. Tus derechos (GDPR)</h2>
          <ul className="list-disc space-y-2 pl-6">
            <li><strong>Acceso:</strong> Solicitar qué datos tuyos procesamos.</li>
            <li><strong>Rectificación:</strong> Corregir datos inexactos.</li>
            <li><strong>Supresión:</strong> Eliminar tus datos ("derecho al olvido").</li>
            <li><strong>Limitación:</strong> Pausar el procesamiento bajo ciertas condiciones.</li>
            <li><strong>Portabilidad:</strong> Recibir tus datos en formato estructurado.</li>
            <li><strong>Oposición:</strong> Rechazar ciertos tratamientos.</li>
          </ul>
          <p className="mt-4">
            Contacta a través de la web. Si no obtienes respuesta, reclama ante la{" "}
            <a href="https://www.aepd.es/" className="text-[var(--color-accent)] hover:underline">
              Agencia Española de Protección de Datos (AEPD)
            </a>
            .
          </p>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">8. Derechos CCPA (California)</h2>
          <p>
            Si resides en California, tienes derecho a solicitar qué datos personales procesamos, a acceder a ellos, y
            a oponerme al tratamiento. Contáctame a través de la web. chattyUS no vende ni comparte datos para marketing
            externo.
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
