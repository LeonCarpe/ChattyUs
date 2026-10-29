import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CHARACTERS, getCharacter } from "@/lib/characters/registry";
import { ChatPanel } from "@/components/chat-panel";
import { SiteFooter } from "@/components/site-footer";
import { SiteLogo } from "@/components/site-logo";

interface CharacterPageProps {
  readonly params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return CHARACTERS.map((character) => ({ slug: character.slug }));
}

export async function generateMetadata({ params }: CharacterPageProps): Promise<Metadata> {
  const character = getCharacter((await params).slug);
  if (!character) {
    return {};
  }
  const description = `Conversa con ${character.name}. ${character.summary}`;
  const path = `/personaje/${character.slug}`;
  return {
    title: character.name,
    description,
    alternates: { canonical: path },
    openGraph: { title: character.name, description, url: path, images: [`/personajes/${character.slug}.jpg`] },
  };
}

export default async function CharacterPage({ params }: CharacterPageProps) {
  const { slug } = await params;
  const character = getCharacter(slug);
  if (!character) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-[var(--color-rule)] bg-[var(--color-paper)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-6 md:px-12">
          <SiteLogo />
          <Link
            href="/"
            className="text-xs uppercase tracking-widest text-[var(--color-muted)] transition-colors hover:text-[var(--color-ink)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
          >
            ← Personajes
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-grow flex-col gap-12 px-6 py-12 md:px-12 md:py-20">
        <header className="flex flex-col gap-6 border-b border-[var(--color-rule)] pb-10 md:flex-row md:items-end md:gap-10">
          <div className="flex flex-col items-start gap-2">
            <Image
              src={`/personajes/${character.slug}.jpg`}
              alt=""
              width={224}
              height={224}
              priority
              className="h-56 w-56 rounded-xl object-cover"
            />
            <span className="max-w-56 text-[10px] uppercase tracking-widest text-[var(--color-muted)]">
              Ilustración generada por IA, no retrato
            </span>
          </div>
          <div className="flex flex-col gap-4">
            <p className="text-xs font-medium uppercase tracking-widest text-[var(--color-accent)]">{character.era}</p>
            <h1 className="font-serif text-5xl leading-[1.05] tracking-tight text-[var(--color-ink)] md:text-6xl">
              {character.name}
            </h1>
            <p className="max-w-2xl text-lg font-light text-[var(--color-muted)]">{character.summary}</p>
            <p role="note" className="text-xs italic text-[var(--color-muted)]">
              Recreación con inteligencia artificial basada en fuentes históricas. No es la persona real y puede contener
              errores.
            </p>
          </div>
        </header>

        <ChatPanel characterSlug={character.slug} characterName={character.name} greeting={character.greeting} />
      </main>

      <SiteFooter />
    </div>
  );
}
