import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteLogo } from "@/components/site-logo";

export const metadata: Metadata = {
  title: "Términos de Uso",
  description: "Términos y condiciones de uso de chattyUS.",
};

export default function TermsPage() {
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
        <header className="border-b border-[var(--color-rule)] pb-8">
          <h1 className="font-serif text-5xl leading-tight text-[var(--color-ink)]">Términos de Uso</h1>
        </header>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">1. Aceptación de términos</h2>
          <p>
            Al acceder y usar chattyUS, aceptas estos términos. Si no estás de acuerdo, no uses el servicio.
          </p>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">2. Descripción del servicio</h2>
          <p>
            chattyUS es una aplicación web que permite conversaciones con recreaciones basadas en inteligencia artificial
            de figuras históricas y literarias. No son personas reales, sino simulaciones entrenadas en datos históricos.
          </p>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">3. Disclaimer: contenido generado por IA</h2>
          <p>
            Las respuestas generadas por la IA <strong>pueden contener errores, imprecisiones o información inexacta</strong>.
            No verificamos cada respuesta contra fuentes históricas. No uses este servicio para:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Decisiones médicas, legales o financieras</li>
            <li>Información crítica que requiera verificación humana</li>
            <li>Contenido para menores sin supervisión adulta</li>
          </ul>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">4. Prohibiciones</h2>
          <p>No puedes usar chattyUS para:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Generar contenido ilegal, ofensivo, discriminatorio o de odio</li>
            <li>Acoso, suplantación de identidad o phishing</li>
            <li>Distribuir malware o contenido malicioso</li>
            <li>Violar derechos de autor o propiedad intelectual</li>
            <li>Intentar acceder a sistemas sin autorización</li>
          </ul>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">5. Limitación de responsabilidad</h2>
          <p>
            chattyUS se ofrece "tal cual" sin garantías. No somos responsables de:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Errores o imprecisiones en las respuestas de IA</li>
            <li>Interrupciones del servicio</li>
            <li>Pérdida de datos (no almacenamos historiales)</li>
            <li>Daños indirectos o consecuentes</li>
          </ul>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">6. Cambios en el servicio</h2>
          <p>
            Podemos modificar o interrumpir chattyUS sin previo aviso. No somos responsables de los efectos de esos cambios.
          </p>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">7. Privacidad y datos</h2>
          <p>
            Lee nuestra <Link href="/privacidad" className="text-[var(--color-accent)] hover:underline">Política de Privacidad</Link> para
            entender cómo tratamos tus datos.
          </p>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">8. Ley aplicable</h2>
          <p>
            Estos términos se rigen por la ley española y la legislación de la UE (GDPR). Cualquier disputa se resolverá
            ante los tribunales competentes.
          </p>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">9. Contacto</h2>
          <p>Para preguntas, contáctanos a través de la web o redes sociales.</p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
