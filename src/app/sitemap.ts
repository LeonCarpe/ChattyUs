import type { MetadataRoute } from "next";
import { CHARACTERS } from "@/lib/characters/registry";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ["/", "/aviso-legal", "/privacidad"];
  const characterPaths = CHARACTERS.map((character) => `/personaje/${character.slug}`);

  return [...staticPaths, ...characterPaths].map((path) => ({ url: `${SITE_URL}${path}` }));
}
