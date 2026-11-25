import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--color-rule)]">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-6 px-6 py-10 md:flex-row md:px-12">
        <div className="flex flex-col items-center gap-2 md:items-start">
          <span className="font-serif text-lg italic text-[var(--color-ink)]">chattyUS</span>
          <p className="text-center text-xs italic text-[var(--color-accent)] md:text-left">
            Recreaciones con inteligencia artificial basadas en fuentes históricas. Pueden contener errores.
          </p>
        </div>
        <nav aria-label="Legal" className="flex gap-6 text-xs uppercase tracking-widest text-[var(--color-muted)]">
          <Link href="/aviso-legal" className="transition-colors hover:text-[var(--color-ink)]">
            Aviso legal
          </Link>
          <Link href="/privacidad" className="transition-colors hover:text-[var(--color-ink)]">
            Privacidad
          </Link>
          <Link href="/terminos" className="transition-colors hover:text-[var(--color-ink)]">
            Términos
          </Link>
        </nav>
      </div>
    </footer>
  );
}
