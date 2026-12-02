import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api, NetworkError } from './lib/api';
import { AdminContext, type AdminContextValue } from './lib/admin';
import { useApi } from './lib/useApi';
import type { Stats } from './lib/types';
import Login from './Login';
import Home from './views/Home';
import Payments from './views/Payments';
import Users from './views/Users';
import AiCosts from './views/AiCosts';
import UserDrawer from './components/UserDrawer';
import { Icon, ICONS } from './components/ui';

type Me = { email: string; isAdmin: boolean };
type Phase = { name: 'loading' } | { name: 'login'; message?: string } | { name: 'ready'; me: Me };

const VIEWS = [
  { id: 'accueil', label: 'Accueil', icon: ICONS.home },
  { id: 'paiements', label: 'Paiements', icon: ICONS.pay },
  { id: 'comptes', label: 'Comptes', icon: ICONS.users },
  { id: 'ia', label: 'Coûts IA', icon: ICONS.spark },
] as const;
type ViewId = (typeof VIEWS)[number]['id'];

const currentView = (): ViewId => {
  const h = window.location.hash.replace('#/', '');
  return (VIEWS.find((v) => v.id === h)?.id ?? 'accueil') as ViewId;
};

export default function App() {
  const [phase, setPhase] = useState<Phase>({ name: 'loading' });

  const check = useCallback(async () => {
    try {
      const r = await api<Me>('GET', '/auth/me');
      if (r.status === 200 && r.data.isAdmin) setPhase({ name: 'ready', me: r.data });
      else if (r.status === 200) setPhase({ name: 'login', message: "Ce compte n'a pas accès au backoffice." });
      else setPhase({ name: 'login' });
    } catch (e) {
      setPhase({ name: 'login', message: e instanceof NetworkError ? 'Serveur injoignable.' : 'Erreur inattendue.' });
    }
  }, []);

  useEffect(() => {
    void check();
  }, [check]);

  const onCredential = useCallback(
    async (credential: string) => {
      try {
        const r = await api('POST', '/auth/google', { credential });
        if (r.status === 200) return void check();
        setPhase({ name: 'login', message: r.status === 403 ? "Ce compte n'est pas autorisé." : 'Connexion refusée.' });
      } catch {
        setPhase({ name: 'login', message: 'Serveur injoignable.' });
      }
    },
    [check],
  );

  const onUnauth = useCallback(() => setPhase({ name: 'login', message: 'Session expirée. Reconnectez-vous.' }), []);

  const logout = useCallback(async () => {
    try {
      await api('POST', '/auth/logout');
    } finally {
      setPhase({ name: 'login' });
    }
  }, []);

  if (phase.name === 'loading') return <p className="boot muted" role="status">Chargement…</p>;
  if (phase.name === 'login') return <Login onCredential={(c) => void onCredential(c)} message={phase.message} />;
  return <Shell me={phase.me} onUnauth={onUnauth} logout={() => void logout()} />;
}

function Shell({ me, onUnauth, logout }: { me: Me; onUnauth: () => void; logout: () => void }) {
  const [view, setView] = useState<ViewId>(currentView);
  const [userId, setUserId] = useState<number | null>(null);
  const [version, setVersion] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<number>();
  const stats = useApi<Stats>('/admin/stats', onUnauth, version);

  useEffect(() => {
    const onHash = () => {
      setView(currentView());
      setUserId(null);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Revenir sur l'onglet (après avoir lu le SMS de paiement) rafraîchit les listes.
  useEffect(() => {
    const onVisible = () => document.visibilityState === 'visible' && setVersion((v) => v + 1);
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  const toast = useCallback((m: string) => {
    setMessage(m);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(null), 4000);
  }, []);
  const changed = useCallback(() => setVersion((v) => v + 1), []);
  const closeUser = useCallback(() => setUserId(null), []);

  const ctx = useMemo<AdminContextValue>(
    () => ({ onUnauth, openUser: setUserId, toast, stats, version, changed }),
    [onUnauth, toast, stats, version, changed],
  );
  const pending = stats.data?.payments.pending ?? 0;

  return (
    <AdminContext.Provider value={ctx}>
      <div className="shell">
        <header className="top">
          <a className="brand" href="#/accueil">
            <span className="brand-mark"><Icon d={ICONS.bolt} size={18} /></span>
            <span>ElecTracker <em>Backoffice</em></span>
          </a>
          <button type="button" className="top-out" onClick={logout} aria-label="Se déconnecter">
            <Icon d={ICONS.out} />
          </button>
        </header>
        <nav className="nav" aria-label="Navigation">
          <a className="brand nav-brand" href="#/accueil">
            <span className="brand-mark"><Icon d={ICONS.bolt} size={18} /></span>
            <span>ElecTracker <em>Backoffice</em></span>
          </a>
          {VIEWS.map((v) => (
            <a key={v.id} href={`#/${v.id}`} className={`nav-link${view === v.id ? ' is-active' : ''}`} aria-current={view === v.id ? 'page' : undefined}>
              <Icon d={v.icon} />
              <span>{v.label}</span>
              {v.id === 'paiements' && pending > 0 && <span className="count" aria-label={`${pending} en attente`}>{pending}</span>}
            </a>
          ))}
          <div className="nav-foot">
            <span className="muted small">{me.email}</span>
            <button type="button" className="btn" onClick={logout}>Se déconnecter</button>
          </div>
        </nav>
        <main className="main">
          {view === 'accueil' && <Home />}
          {view === 'paiements' && <Payments />}
          {view === 'comptes' && <Users />}
          {view === 'ia' && <AiCosts />}
        </main>
      </div>
      {userId !== null && <UserDrawer id={userId} onClose={closeUser} />}
      <div className="toast-zone" aria-live="polite">{message && <p className="toast">{message}</p>}</div>
    </AdminContext.Provider>
  );
}
