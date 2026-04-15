import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { Analytics } from '@vercel/analytics/next'
import SessionProvider from '@/components/SessionProvider'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'Chatty Us – Relationship decisions with clarity',
    template: '%s | Chatty Us',
  },
  description:
    'Relationship decision platform. Share your dilemma, receive structured advice, and learn which decisions work best.',
  openGraph: {
    type: 'website',
    siteName: 'Chatty Us',
  },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = cookies()
  const locale = cookieStore.get('NEXT_LOCALE')?.value ?? 'es'

  return (
    <html lang={locale}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;450;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <SessionProvider>{children}</SessionProvider>
        <Analytics />
      </body>
    </html>
  )
}
