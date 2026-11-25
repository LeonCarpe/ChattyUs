'use client';

import { useEffect, useState } from 'react';

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const hasConsent = localStorage.getItem('cookie-consent');
    if (!hasConsent) {
      setShowBanner(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookie-consent', 'accepted');
    setShowBanner(false);
    // Load Analytics after consent
    window.location.reload();
  };

  const handleReject = () => {
    localStorage.setItem('cookie-consent', 'rejected');
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-[var(--color-rule)] bg-[var(--color-paper)] p-6 md:p-8">
      <div className="mx-auto max-w-7xl">
        <p className="mb-4 text-sm text-[var(--color-muted)]">
          Usamos consentimiento para Analytics. Consulta nuestra{' '}
          <a href="/privacidad" className="underline hover:text-[var(--color-ink)]">
            política de privacidad
          </a>
          .
        </p>
        <div className="flex gap-3">
          <button
            onClick={handleReject}
            className="rounded border border-[var(--color-rule)] px-4 py-2 text-sm font-medium text-[var(--color-muted)] transition-colors hover:bg-[var(--color-rule)]/30"
          >
            Rechazar
          </button>
          <button
            onClick={handleAccept}
            className="rounded bg-[var(--color-accent)] px-4 py-2 text-sm font-medium text-white transition-colors hover:opacity-90"
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
}
