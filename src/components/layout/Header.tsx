'use client'

import { Link, useRouter, usePathname } from '@/lib/navigation'
import { useSession, signOut } from 'next-auth/react'
import { useTranslations, useLocale } from 'next-intl'
import { Heart, PlusCircle, Menu, X, LogOut } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { getInitials } from '@/lib/utils'

export function Header() {
  const { data: session } = useSession()
  const pathname = usePathname()
  const router = useRouter()
  const locale = useLocale()
  const t = useTranslations('nav')
  const searchParams = useSearchParams()
  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const user = session?.user

  return (
    <header
      style={{
        background: 'var(--color-card)',
        borderBottom: '1px solid var(--color-border)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        backdropFilter: 'blur(8px)',
      }}
    >
      <div className="container-page" style={{ paddingBlock: '0.875rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          {/* Logo */}
          <Link
            href="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              textDecoration: 'none',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                background: 'var(--color-primary)',
                borderRadius: '50%',
                padding: '0.375rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Heart size={16} color="white" fill="white" />
            </div>
            <span
              style={{
                fontWeight: 700,
                fontSize: '1.125rem',
                color: 'var(--color-text)',
                letterSpacing: '-0.02em',
              }}
            >
              Between Us App
            </span>
          </Link>

          {/* Nav – desktop */}
          <nav
            style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginLeft: '0.5rem' }}
            className="hidden-mobile"
          >
            <NavLink href="/casos" active={pathname.startsWith('/casos') && searchParams.get('filter') !== 'resolved'}>
              {t('cases')}
            </NavLink>
            <NavLink href="/casos?filter=resolved" active={pathname.startsWith('/casos') && searchParams.get('filter') === 'resolved'}>
              {t('resolved')}
            </NavLink>
            <NavLink href="/asesores" active={pathname.startsWith('/asesores')}>
              {t('advisors')}
            </NavLink>
          </nav>

          <div style={{ flex: 1 }} />

          {/* Language toggle */}
          <div style={{ display: 'flex', gap: '0.125rem' }} className="hidden-mobile">
            {(['es', 'en'] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => router.replace(pathname, { locale: lang })}
                style={{
                  fontSize: '0.75rem',
                  fontWeight: locale === lang ? 700 : 400,
                  color: locale === lang ? 'var(--color-primary)' : 'var(--color-text-muted)',
                  background: locale === lang ? 'var(--color-primary-light)' : 'transparent',
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.25rem 0.5rem',
                  cursor: 'pointer',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                {lang}
              </button>
            ))}
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {user ? (
              <>
                <Link
                  href="/casos/nuevo"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.375rem',
                    background: 'var(--color-primary)',
                    color: 'white',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    padding: '0.5rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    textDecoration: 'none',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <PlusCircle size={15} />
                  <span className="hidden-mobile">{t('newCase')}</span>
                </Link>

                {/* Avatar / user menu */}
                <div style={{ position: 'relative' }}>
                  <button
                    onClick={() => setUserMenuOpen((v) => !v)}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      background: 'var(--color-primary-light)',
                      color: 'var(--color-primary)',
                      border: 'none',
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontSize: '0.875rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                    aria-label={t('userMenu')}
                  >
                    {user.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.image} alt={user.name ?? ''} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      getInitials(user.name ?? user.email ?? 'U')
                    )}
                  </button>

                  {userMenuOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        right: 0,
                        top: 'calc(100% + 0.5rem)',
                        background: 'var(--color-card)',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-md)',
                        boxShadow: 'var(--shadow-modal)',
                        minWidth: '12rem',
                        overflow: 'hidden',
                        zIndex: 100,
                      }}
                    >
                      <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--color-border)' }}>
                        <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--color-text)' }}>
                          {user.name ?? user.email}
                        </p>
                        {user.username && (
                          <p style={{ fontSize: '0.75rem', color: 'var(--color-text-faint)' }}>
                            @{user.username}
                          </p>
                        )}
                      </div>
                      {user.username && (
                        <Link
                          href={`/perfil/${user.username}`}
                          onClick={() => setUserMenuOpen(false)}
                          style={{
                            display: 'block',
                            padding: '0.625rem 1rem',
                            fontSize: '0.875rem',
                            color: 'var(--color-text)',
                            textDecoration: 'none',
                          }}
                        >
                          {t('myProfile')}
                        </Link>
                      )}
                      <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '0.625rem 1rem',
                          fontSize: '0.875rem',
                          color: 'var(--color-error)',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                        }}
                      >
                        <LogOut size={14} />
                        {t('signOut')}
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/iniciar-sesion"
                  style={{
                    background: 'transparent',
                    border: '1px solid var(--color-border-strong)',
                    color: 'var(--color-text)',
                    fontWeight: 500,
                    fontSize: '0.875rem',
                    padding: '0.4rem 0.875rem',
                    borderRadius: 'var(--radius-md)',
                    textDecoration: 'none',
                  }}
                >
                  {t('signIn')}
                </Link>
                <Link
                  href="/registrarse"
                  style={{
                    background: 'var(--color-primary)',
                    color: 'white',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    padding: '0.4rem 0.875rem',
                    borderRadius: 'var(--radius-md)',
                    textDecoration: 'none',
                  }}
                >
                  {t('signUp')}
                </Link>
              </>
            )}

            {/* Mobile menu toggle */}
            <button
              className="show-mobile"
              onClick={() => setMenuOpen((v) => !v)}
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--color-text)',
                padding: '0.25rem',
              }}
              aria-label={t('menu')}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {menuOpen && (
          <nav
            style={{
              paddingBlock: '0.75rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.25rem',
              borderTop: '1px solid var(--color-border)',
              marginTop: '0.875rem',
            }}
          >
            <MobileNavLink href="/casos" onClick={() => setMenuOpen(false)}>{t('cases')}</MobileNavLink>
            <MobileNavLink href="/casos?filter=resolved" onClick={() => setMenuOpen(false)}>{t('resolved')}</MobileNavLink>
            <MobileNavLink href="/asesores" onClick={() => setMenuOpen(false)}>{t('advisors')}</MobileNavLink>
            {/* Language toggle – mobile */}
            <div style={{ display: 'flex', gap: '0.5rem', padding: '0.625rem 0.75rem' }}>
              {(['es', 'en'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => { router.replace(pathname, { locale: lang }); setMenuOpen(false) }}
                  style={{
                    fontSize: '0.875rem',
                    fontWeight: locale === lang ? 700 : 400,
                    color: locale === lang ? 'var(--color-primary)' : 'var(--color-text-muted)',
                    background: locale === lang ? 'var(--color-primary-light)' : 'transparent',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.25rem 0.75rem',
                    cursor: 'pointer',
                    textTransform: 'uppercase',
                  }}
                >
                  {lang}
                </button>
              ))}
            </div>
          </nav>
        )}
      </div>

      <style>{`
        @media (max-width: 640px) {
          .hidden-mobile { display: none !important; }
          .show-mobile { display: flex !important; }
        }
        @media (min-width: 641px) {
          .show-mobile { display: none !important; }
        }
      `}</style>
    </header>
  )
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      style={{
        fontSize: '0.875rem',
        fontWeight: active ? 600 : 450,
        color: active ? 'var(--color-primary)' : 'var(--color-text-muted)',
        textDecoration: 'none',
        padding: '0.375rem 0.625rem',
        borderRadius: 'var(--radius-sm)',
        background: active ? 'var(--color-primary-light)' : 'transparent',
      }}
    >
      {children}
    </Link>
  )
}

function MobileNavLink({ href, onClick, children }: { href: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      style={{
        fontSize: '1rem',
        fontWeight: 500,
        color: 'var(--color-text)',
        textDecoration: 'none',
        padding: '0.625rem 0.75rem',
        borderRadius: 'var(--radius-sm)',
      }}
    >
      {children}
    </Link>
  )
}
