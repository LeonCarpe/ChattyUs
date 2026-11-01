import { CHARACTERS } from "@/lib/characters/registry";
import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteLogo } from "@/components/site-logo";

const CHARACTER_COUNT_LABEL = String(CHARACTERS.length).padStart(2, "0");

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-[var(--color-rule)] bg-[var(--color-paper)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-6 md:px-12">
          <SiteLogo />
          <span className="hidden text-[10px] uppercase tracking-widest text-[var(--color-muted)] lg:inline">
            Diálogos con la historia
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-grow px-6 py-12 md:px-12 md:py-20">
        <section className="max-w-4xl border-b border-[var(--color-rule)] pb-16 md:pb-24">
          <div className="mb-8 flex flex-wrap items-center gap-3 text-xs uppercase tracking-widest text-[var(--color-muted)] md:gap-6">
            <span className="font-semibold text-[var(--color-accent)]">Vol. I</span>
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--color-rule)]" />
            <span>{CHARACTERS.length} conversaciones</span>
          </div>

          <h1 className="mb-8 font-serif text-5xl leading-[1.05] tracking-tight text-[var(--color-ink)] sm:text-6xl md:text-7xl">
            Habla con quien hizo <em className="text-[var(--color-accent)]">historia</em>.
          </h1>

          <p className="max-w-2xl text-lg font-light leading-relaxed text-[var(--color-ink)]/90 md:text-xl">
            Conversaciones con figuras históricas y literarias. Recreaciones con IA, basadas en fuentes históricas.
          </p>
        </section>

        <div className="flex flex-col gap-4 border-b border-[var(--color-rule)] py-8 text-xs uppercase tracking-widest text-[var(--color-muted)] sm:flex-row sm:items-end sm:justify-between">
          <span>
            <span className="font-semibold text-[var(--color-ink)]">Índice</span> / Personajes
          </span>
          <span className="font-mono text-[11px]">01 — {CHARACTER_COUNT_LABEL}</span>
        </div>

        <ol className="divide-y divide-[var(--color-rule)]">
          {CHARACTERS.map((character, index) => (
            <li key={character.slug}>
              <Link
                href={`/personaje/${character.slug}`}
                className="group -mx-2 block px-2 py-8 transition-colors duration-300 hover:bg-[var(--color-rule)]/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] md:py-10"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-8">
                  <div className="flex items-center gap-6 md:gap-10">
                    <span className="font-serif text-2xl font-light text-[var(--color-muted)] transition-colors group-hover:text-[var(--color-accent)] md:text-3xl">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <Image
                      src={`/personajes/${character.slug}.jpg`}
                      alt=""
                      width={224}
                      height={224}
                      priority
                      quality={90}
                      className="hidden h-24 w-24 shrink-0 rounded-lg object-cover sm:block"
                    />
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-baseline gap-x-3">
                        <h2 className="font-serif text-2xl font-normal text-[var(--color-ink)] underline-offset-8 decoration-1 group-hover:underline md:text-3xl lg:text-4xl">
                          {character.name}
                        </h2>
                        <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-accent)]">
                          {character.era}
                        </span>
                      </div>
                      <p className="max-w-2xl text-sm font-light text-[var(--color-muted)] md:text-base">
                        {character.summary}
                      </p>
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    className="self-end text-2xl transition-transform duration-300 group-hover:translate-x-2 md:self-center md:text-3xl"
                  >
                    →
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ol>

        <section className="mt-20 grid grid-cols-1 gap-8 border-t border-[var(--color-rule)] pt-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="font-serif text-xs italic uppercase tracking-widest text-[var(--color-muted)]">Nota</p>
            <h3 className="mt-2 font-serif text-2xl font-normal text-[var(--color-ink)]">
              Recreaciones, no personas.
            </h3>
          </div>
          <p className="text-sm font-light leading-relaxed text-[var(--color-muted)] md:col-span-8">
            Cada personaje es una recreación con IA basada en fuentes históricas y obras publicadas. Las ilustraciones
            están generadas por IA y no son retratos reales. No es la persona real y puede contener errores.
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
