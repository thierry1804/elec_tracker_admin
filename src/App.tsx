import { useCallback, useEffect, useState } from 'react';
import { api, NetworkError } from './lib/api';
import Login from './Login';
import Dashboard from './views/Dashboard';
import Payments from './views/Payments';
import Users from './views/Users';
import AiCosts from './views/AiCosts';

type Me = { email: string; isAdmin: boolean };
type Phase = { name: 'loading' } | { name: 'login'; message?: string } | { name: 'ready'; me: Me };

const VIEWS = [
  { id: 'tableau', label: 'Tableau de bord' },
  { id: 'paiements', label: 'Paiements' },
  { id: 'comptes', label: 'Comptes' },
  { id: 'ia', label: 'Coûts IA' },
] as const;
type ViewId = (typeof VIEWS)[number]['id'];

const currentView = (): ViewId => {
  const h = window.location.hash.replace('#/', '');
  return (VIEWS.find((v) => v.id === h)?.id ?? 'tableau') as ViewId;
};

export default function App() {
  const [phase, setPhase] = useState<Phase>({ name: 'loading' });
  const [view, setView] = useState<ViewId>(currentView);

  useEffect(() => {
    const onHash = () => setView(currentView());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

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

  const logout = async () => {
    try {
      await api('POST', '/auth/logout');
    } finally {
      setPhase({ name: 'login' });
    }
  };

  if (phase.name === 'loading') return <p className="boot muted" role="status">Chargement…</p>;
  if (phase.name === 'login') return <Login onCredential={(c) => void onCredential(c)} message={phase.message} />;

  const onUnauth = () => setPhase({ name: 'login', message: 'Session expirée. Reconnectez-vous.' });

  return (
    <div className="shell">
      <aside className="side">
        <div className="side-brand"><span className="brand-mark" aria-hidden>⚡</span> ElecTracker</div>
        <nav aria-label="Navigation">
          {VIEWS.map((v) => (
            <a key={v.id} href={`#/${v.id}`} className={`side-link${view === v.id ? ' is-active' : ''}`} aria-current={view === v.id ? 'page' : undefined}>
              {v.label}
            </a>
          ))}
        </nav>
        <div className="side-foot">
          <span className="muted small">{phase.me.email}</span>
          <button type="button" className="btn btn--ghost" onClick={() => void logout()}>Déconnexion</button>
        </div>
      </aside>
      <main className="main">
        {view === 'tableau' && <Dashboard onUnauth={onUnauth} />}
        {view === 'paiements' && <Payments onUnauth={onUnauth} />}
        {view === 'comptes' && <Users onUnauth={onUnauth} />}
        {view === 'ia' && <AiCosts onUnauth={onUnauth} />}
      </main>
    </div>
  );
}
