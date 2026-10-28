import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Aviso legal",
  description: "Aviso legal e identificación del titular de chattyUS.",
};

export default function LegalNoticePage() {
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
          <h1 className="font-serif text-5xl leading-tight text-[var(--color-ink)]">Aviso legal</h1>
        </header>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">1. Titular</h2>
          <p>
            Titular del sitio: [NOMBRE Y APELLIDOS O RAZÓN SOCIAL], con NIF/CIF [NÚMERO], domicilio en [DOMICILIO] y
            correo de contacto [EMAIL].
          </p>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">2. Objeto del sitio</h2>
          <p>
            chattyUS ofrece conversaciones con recreaciones de figuras históricas y literarias, con fines informativos
            y educativos.
          </p>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">3. Naturaleza del contenido</h2>
          <p>
            Las respuestas son generadas por inteligencia artificial. Los personajes son recreaciones, no las personas
            reales. Nada de lo publicado constituye asesoramiento jurídico, fiscal, médico ni de ningún otro tipo
            profesional.
          </p>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">4. Exactitud y responsabilidad</h2>
          <p>
            El titular no garantiza la exactitud de las respuestas generadas. El usuario es responsable del uso que haga
            de la información obtenida.
          </p>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">5. Propiedad intelectual</h2>
          <p>
            Los textos y obras de los personajes citados son de dominio público. El diseño, el código y los contenidos
            propios del sitio son del titular [revisar licencia].
          </p>
        </section>

        <section className="flex flex-col gap-4 text-[var(--color-ink)]">
          <h2 className="font-serif text-2xl">6. Ley aplicable</h2>
          <p>
            Este sitio se rige por la legislación española. Para cualquier controversia, las partes se someten a los
            juzgados que correspondan según la ley [revisar fuero].
          </p>
        </section>

        <p className="text-sm text-[var(--color-muted)]">
          Consulta también nuestra <Link href="/privacidad" className="underline">política de privacidad</Link>.
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}
