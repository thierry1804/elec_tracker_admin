import { useEffect, useRef, useState } from 'react';
import { GOOGLE_CLIENT_ID } from './lib/api';
import { Icon, ICONS } from './components/ui';

interface GoogleId {
  initialize: (c: { client_id: string; callback: (r: { credential: string }) => void; ux_mode?: 'popup'; auto_select?: boolean }) => void;
  renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
}
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

const SRC = 'https://accounts.google.com/gsi/client';

function loadScript(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = Object.assign(document.createElement('script'), { src: SRC, async: true, defer: true });
    s.addEventListener('load', () => resolve(), { once: true });
    s.addEventListener('error', () => reject(new Error('script')), { once: true });
    document.head.appendChild(s);
  });
}

export default function Login({ onCredential, message }: { onCredential: (c: string) => void; message?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !ref.current || !window.google) return;
        window.google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: (r) => onCredential(r.credential), ux_mode: 'popup', auto_select: false });
        window.google.accounts.id.renderButton(ref.current, { theme: 'filled_black', size: 'large', text: 'signin_with', locale: 'fr', width: 280 });
      })
      .catch(() => !cancelled && setError('Impossible de charger la connexion Google.'));
    return () => {
      cancelled = true;
    };
  }, [onCredential]);

  return (
    <main className="login">
      <div className="login-card">
        <span className="brand-mark"><Icon d={ICONS.bolt} size={20} /></span>
        <h1>Backoffice ElecTracker</h1>
        <p className="muted">Réservé aux administrateurs. Connectez-vous avec votre compte Google.</p>
        {message && <p className="alert alert--error" role="alert">{message}</p>}
        {!GOOGLE_CLIENT_ID ? <p className="alert alert--error">VITE_GOOGLE_CLIENT_ID manquant.</p> : <div ref={ref} className="login-google" />}
        {error && <p className="alert alert--error">{error}</p>}
      </div>
    </main>
  );
}
