import { useEffect, useState } from 'react';
import { useAdmin } from '../lib/admin';
import { useApi } from '../lib/useApi';
import type { AdminUser } from '../lib/types';
import { Async, Empty, Icon, ICONS } from '../components/ui';
import UserRow from '../components/UserRow';

const PAGE = 25;
const PLANS = [
  { id: '', label: 'Tous' },
  { id: 'premium', label: 'Premium' },
  { id: 'free', label: 'Gratuit' },
] as const;

export default function Users() {
  const { onUnauth, version } = useAdmin();
  const [q, setQ] = useState('');
  const [term, setTerm] = useState('');
  const [plan, setPlan] = useState('');
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    const t = window.setTimeout(() => {
      setTerm(q.trim());
      setOffset(0);
    }, 300);
    return () => window.clearTimeout(t);
  }, [q]);
  const res = useApi<{ total: number; items: AdminUser[] }>(`/admin/users?q=${encodeURIComponent(term)}&plan=${plan}&limit=${PAGE}&offset=${offset}`, onUnauth, version);

  return (
    <>
      <header className="page-head">
        <h1>Comptes</h1>
        <p className="muted">Touchez un compte pour voir sa fiche et changer son plan.</p>
      </header>
      <div className="toolbar">
        <div className="tabs" role="tablist" aria-label="Filtrer par plan">
          {PLANS.map((p) => (
            <button key={p.id} type="button" role="tab" aria-selected={plan === p.id} className={`tab${plan === p.id ? ' is-active' : ''}`} onClick={() => { setPlan(p.id); setOffset(0); }}>
              {p.label}
            </button>
          ))}
        </div>
        <label className="search search--sm">
          <Icon d={ICONS.search} size={18} />
          <input type="search" placeholder="Rechercher par e-mail" aria-label="Rechercher par e-mail" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>
      <Async res={res}>
        {(d) => d.items.length === 0 ? <Empty title="Aucun compte trouvé" /> : (
          <>
            <ul className="list list--table">{d.items.map((u) => <UserRow key={u.id} user={u} detailed />)}</ul>
            <div className="pager">
              <span className="muted small">{offset + 1}–{Math.min(offset + PAGE, d.total)} sur {d.total}</span>
              <button type="button" className="btn" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - PAGE))}>Précédent</button>
              <button type="button" className="btn" disabled={offset + PAGE >= d.total} onClick={() => setOffset(offset + PAGE)}>Suivant</button>
            </div>
          </>
        )}
      </Async>
    </>
  );
}
