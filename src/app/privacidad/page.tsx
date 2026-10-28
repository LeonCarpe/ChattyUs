import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Privacidad",
  description: "Qué datos trata chattyUS y cómo ejercer tus derechos.",
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-[var(--color-rule)]">
        <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-6 md:px-12">
          <Link href="/" className="font-serif text-3xl italic tracking-tight text-[var(--color-ink)]">
            chattyUS
          </Link>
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
            Los datos del chat se usan solo para generar la respuesta que pides. Base legal: prestación del servicio que
            solicitas [revisar base legal].
          </p>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">5. Transferencias internacionales</h2>
          <p>
            El proveedor de IA está en Estados Unidos. La garantía aplicable (cláusulas contractuales tipo o marco de
            privacidad UE-EE. UU.) debe confirmarse antes de publicar [pendiente].
          </p>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">6. Cookies</h2>
          <p>chattyUS no usa cookies propias de seguimiento. [Confirmar si el alojamiento o analítica usan cookies].</p>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">7. Tus derechos</h2>
          <p>
            Puedes pedir acceso, rectificación, supresión, limitación u oposición escribiendo a [EMAIL DE CONTACTO]. Si
            no quedas satisfecho, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
