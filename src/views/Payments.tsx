import { useState } from 'react';
import { useAdmin } from '../lib/admin';
import { useApi } from '../lib/useApi';
import { fmtAr } from '../lib/format';
import type { Payment } from '../lib/types';
import { Async, Empty, Icon, ICONS } from '../components/ui';
import PaymentCard from '../components/PaymentCard';

const FILTERS = [
  { id: 'pending', label: 'En attente' },
  { id: 'approved', label: 'Validés' },
  { id: 'rejected', label: 'Refusés' },
  { id: '', label: 'Tous' },
] as const;

export default function Payments() {
  const { onUnauth, version, stats } = useAdmin();
  const [status, setStatus] = useState<string>('pending');
  const [q, setQ] = useState('');
  const res = useApi<{ items: Payment[] }>(`/admin/payments?status=${status}&limit=200`, onUnauth, version);
  const needle = q.trim().toLowerCase();

  return (
    <>
      <header className="page-head">
        <h1>Paiements</h1>
        <p className="muted">Comparez la référence au SMS Mobile Money reçu avant de valider.</p>
      </header>
      <div className="toolbar">
        <div className="tabs" role="tablist" aria-label="Filtrer par statut">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" role="tab" aria-selected={status === f.id} className={`tab${status === f.id ? ' is-active' : ''}`} onClick={() => setStatus(f.id)}>
              {f.label}
              {f.id === 'pending' && !!stats.data?.payments.pending && <span className="count">{stats.data.payments.pending}</span>}
            </button>
          ))}
        </div>
        <label className="search search--sm">
          <Icon d={ICONS.search} size={18} />
          <input type="search" placeholder="Référence ou e-mail" aria-label="Chercher par référence ou e-mail" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>
      <Async res={res}>
        {(d) => {
          const ordered = status === 'pending' ? [...d.items].reverse() : d.items;
          const items = needle ? ordered.filter((p) => `${p.reference} ${p.user.email}`.toLowerCase().includes(needle)) : ordered;
          if (items.length === 0) return <Empty title={needle ? 'Aucun résultat' : status === 'pending' ? 'Rien à valider' : 'Aucune demande dans cette liste'} />;
          return (
            <>
              <p className="muted small">{items.length} demande{items.length > 1 ? 's' : ''} · {fmtAr(items.reduce((s, p) => s + p.amountAr, 0))}</p>
              <div className="cards">{items.map((p) => <PaymentCard key={p.id} payment={p} />)}</div>
            </>
          );
        }}
      </Async>
    </>
  );
}
