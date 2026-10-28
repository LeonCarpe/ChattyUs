import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "chattyUS",
    template: "%s · chattyUS",
  },
  description: "Conversaciones con figuras históricas y literarias. Recreaciones con IA.",
  openGraph: {
    siteName: "chattyUS",
    locale: "es_ES",
    type: "website",
    url: "/",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
