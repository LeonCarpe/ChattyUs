import Link from "next/link";

export function SiteLogo() {
  return (
    <Link href="/" className="inline-flex transition-opacity hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]">
      <img src="/logo.svg" alt="chattyUS" width={160} height={48} className="h-10 w-auto" />
    </Link>
  );
}
