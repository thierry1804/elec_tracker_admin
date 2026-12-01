import { useEffect, useState } from 'react';
import { api, errorMessage } from '../lib/api';
import { useApi } from '../lib/useApi';
import { fmtDate, planLabel } from '../lib/format';
import type { AdminUser } from '../lib/types';

const PAGE = 25;

export default function Users({ onUnauth }: { onUnauth: () => void }) {
  const [q, setQ] = useState('');
  const [debounced, setDebounced] = useState('');
  const [plan, setPlan] = useState('');
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebounced(q);
      setOffset(0);
    }, 300);
    return () => window.clearTimeout(t);
  }, [q]);

  const path = `/admin/users?q=${encodeURIComponent(debounced)}&plan=${plan}&limit=${PAGE}&offset=${offset}`;
  const { data, error, loading, reload } = useApi<{ total: number; items: AdminUser[] }>(path, onUnauth);
  const [busy, setBusy] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const setUserPlan = async (u: AdminUser, body: { plan: 'free' | 'premium'; months?: number }) => {
    setBusy(u.id);
    setActionError(null);
    try {
      const r = await api('POST', `/admin/users/${u.id}/plan`, body);
      if (r.status === 401) return onUnauth();
      if (r.status !== 200) setActionError(errorMessage(r.data, `Erreur ${r.status}.`));
      reload();
    } catch {
      setActionError('Serveur injoignable.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <header className="page-head">
        <h1>Comptes</h1>
        <p className="muted">Recherchez un compte et gérez son plan (offrir des mois, activer, repasser en gratuit).</p>
      </header>
      <div className="toolbar">
        <input className="input" type="search" placeholder="Rechercher par e-mail" aria-label="Rechercher par e-mail" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" aria-label="Filtrer par plan" value={plan} onChange={(e) => { setPlan(e.target.value); setOffset(0); }}>
          <option value="">Tous les plans</option>
          <option value="premium">Premium</option>
          <option value="free">Gratuit</option>
        </select>
      </div>
      {error && <p className="alert alert--error" role="alert">{error}</p>}
      {actionError && <p className="alert alert--error" role="alert">{actionError}</p>}
      {loading && !data && <p className="muted" role="status">Chargement…</p>}
      {data && data.items.length === 0 && <p className="empty">Aucun compte trouvé.</p>}
      {data && data.items.length > 0 && (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Compte</th><th>Plan</th><th>Compteurs</th><th>Lectures IA (mois)</th><th>Inscrit le</th><th /></tr>
              </thead>
              <tbody>
                {data.items.map((u) => (
                  <tr key={u.id}>
                    <td>{u.email} {u.isAdmin && <span className="badge">admin</span>}</td>
                    <td><span className={`badge badge--${u.plan}`}>{planLabel(u)}</span></td>
                    <td>{u.usage.compteurs}</td>
                    <td>{u.usage.aiThisMonth}</td>
                    <td>{fmtDate(u.createdAt)}</td>
                    <td className="actions">
                      <button type="button" className="btn" disabled={busy === u.id} onClick={() => void setUserPlan(u, { plan: 'premium', months: 1 })}>+1 mois</button>
                      <button type="button" className="btn" disabled={busy === u.id} onClick={() => void setUserPlan(u, { plan: 'premium', months: 12 })}>+1 an</button>
                      {u.plan === 'premium' ? (
                        <button type="button" className="btn btn--danger" disabled={busy === u.id} onClick={() => window.confirm(`Repasser ${u.email} en gratuit ?`) && void setUserPlan(u, { plan: 'free' })}>Gratuit</button>
                      ) : (
                        <button type="button" className="btn btn--primary" disabled={busy === u.id} onClick={() => void setUserPlan(u, { plan: 'premium' })}>Premium à vie</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pager">
            <span className="muted small">{offset + 1}–{Math.min(offset + PAGE, data.total)} sur {data.total}</span>
            <button type="button" className="btn" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - PAGE))}>Précédent</button>
            <button type="button" className="btn" disabled={offset + PAGE >= data.total} onClick={() => setOffset(offset + PAGE)}>Suivant</button>
          </div>
        </>
      )}
    </>
  );
}
