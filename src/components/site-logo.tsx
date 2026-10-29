import Image from "next/image";
import Link from "next/link";

export function SiteLogo() {
  return (
    <Link href="/" className="inline-flex transition-opacity hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]">
      <Image src="/logo.svg" alt="chattyUS" width={160} height={48} unoptimized priority className="h-10 w-auto" />
    </Link>
  );
}
