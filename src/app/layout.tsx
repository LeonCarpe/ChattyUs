import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import SessionProvider from '@/components/SessionProvider'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default:  'Between Us App – Relationship decisions with clarity',
    template: '%s | Between Us App',
  },
  description:
    'Relationship decision platform. Share your dilemma, receive structured advice, and learn which decisions work best.',
  openGraph: {
    type:     'website',
    siteName: 'Between Us App',
  },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies()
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
      </body>
    </html>
  )
}
