import { SignupForm } from '@/components/auth/SignupForm'
import { getTranslations } from 'next-intl/server'
import { Heart } from 'lucide-react'
import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth')
  return { title: `${t('createAccount')} – Between Us App` }
}

export default async function SignupPage() {
  const t = await getTranslations('auth')

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--color-surface)',
        padding: '2rem',
      }}
    >
      <div style={{ width: '100%', maxWidth: '26rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 48,
              height: 48,
              background: 'var(--color-primary-light)',
              borderRadius: '50%',
              marginBottom: '1rem',
            }}
          >
            <Heart size={22} color="var(--color-primary)" />
          </div>
          <h1
            style={{
              fontSize: '1.75rem',
              fontWeight: 800,
              color: 'var(--color-text)',
              letterSpacing: '-0.03em',
            }}
          >
            {t('createAccount')}
          </h1>
          <p style={{ color: 'var(--color-text-muted)', marginTop: '0.5rem', fontSize: '0.9375rem' }}>
            {t('createSubtitle')}
          </p>
        </div>
        <div className="card" style={{ padding: '2rem' }}>
          <SignupForm />
        </div>
      </div>
    </div>
  )
}
