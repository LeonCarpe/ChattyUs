import { type NextRequest, NextResponse } from 'next/server'
import createMiddleware from 'next-intl/middleware'
import { getToken } from 'next-auth/jwt'
import { routing } from '@/i18n/routing'

const intlMiddleware = createMiddleware(routing)

// Paths that require authentication (without locale prefix)
const PROTECTED_PATHS = ['/casos/nuevo', '/mi-perfil']

function isProtected(strippedPath: string): boolean {
  return PROTECTED_PATHS.some((p) => strippedPath.startsWith(p))
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Strip locale prefix to check auth (/es/casos/nuevo → /casos/nuevo)
  const localeMatch = pathname.match(/^\/(es|en)(\/|$)/)
  const strippedPath = localeMatch ? pathname.replace(localeMatch[0], '/') : pathname
  const currentLocale = localeMatch?.[1] ?? 'es'

  if (isProtected(strippedPath)) {
    const token = await getToken({
      req:    request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    if (!token) {
      const loginUrl = new URL(`/${currentLocale}/iniciar-sesion`, request.url)
      loginUrl.searchParams.set('callbackUrl', pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  return intlMiddleware(request)
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
}
