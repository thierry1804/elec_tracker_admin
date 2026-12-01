import { useState } from 'react';
import { api, errorMessage } from '../lib/api';
import { useApi } from '../lib/useApi';
import { fmtAr, fmtDateTime, METHOD_LABELS } from '../lib/format';
import type { Payment } from '../lib/types';

const FILTERS = [
  { id: 'pending', label: 'En attente' },
  { id: 'approved', label: 'Validés' },
  { id: 'rejected', label: 'Refusés' },
  { id: '', label: 'Tous' },
] as const;
const STATUS: Record<Payment['status'], string> = { pending: 'En attente', approved: 'Validé', rejected: 'Refusé' };

export default function Payments({ onUnauth }: { onUnauth: () => void }) {
  const [status, setStatus] = useState<string>('pending');
  const { data, error, loading, reload } = useApi<{ items: Payment[] }>(`/admin/payments?status=${status}`, onUnauth);
  const [busy, setBusy] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<number, string>>({});

  const decide = async (p: Payment, approve: boolean) => {
    if (approve && !window.confirm(`Valider ${fmtAr(p.amountAr)} de ${p.user.email} ? Le premium sera activé pour ${p.months} mois.`)) return;
    setBusy(p.id);
    setActionError(null);
    try {
      const r = await api('POST', `/admin/payments/${p.id}/decision`, { approve, note: notes[p.id] ?? '' });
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
        <h1>Paiements</h1>
        <p className="muted">Vérifiez la référence Mobile Money reçue, puis validez pour activer le premium.</p>
      </header>
      <div className="tabs" role="tablist" aria-label="Filtrer par statut">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" role="tab" aria-selected={status === f.id} className={`tab${status === f.id ? ' is-active' : ''}`} onClick={() => setStatus(f.id)}>
            {f.label}
          </button>
        ))}
      </div>
      {error && <p className="alert alert--error" role="alert">{error}</p>}
      {actionError && <p className="alert alert--error" role="alert">{actionError}</p>}
      {loading && !data && <p className="muted" role="status">Chargement…</p>}
      {data && data.items.length === 0 && <p className="empty">Aucune demande {status === 'pending' ? 'en attente' : 'dans cette liste'}.</p>}
      {data && data.items.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Date</th><th>Compte</th><th>Montant</th><th>Moyen · référence</th><th>Statut</th><th /></tr>
            </thead>
            <tbody>
              {data.items.map((p) => (
                <tr key={p.id}>
                  <td>{fmtDateTime(p.createdAt)}</td>
                  <td>{p.user.email}</td>
                  <td><strong>{fmtAr(p.amountAr)}</strong> <span className="muted small">· {p.months} mois</span></td>
                  <td>{METHOD_LABELS[p.method] ?? p.method} · <code>{p.reference}</code></td>
                  <td>
                    <span className={`badge badge--${p.status}`}>{STATUS[p.status]}</span>
                    {p.status !== 'pending' && p.decidedBy && <div className="muted small">par {p.decidedBy}</div>}
                    {p.note && <div className="muted small">{p.note}</div>}
                  </td>
                  <td className="actions">
                    {p.status === 'pending' && (
                      <>
                        <input className="input input--sm" placeholder="Note (facultatif)" aria-label={`Note pour ${p.user.email}`} value={notes[p.id] ?? ''} onChange={(e) => setNotes({ ...notes, [p.id]: e.target.value })} maxLength={255} />
                        <button type="button" className="btn btn--primary" disabled={busy === p.id} onClick={() => void decide(p, true)}>Valider</button>
                        <button type="button" className="btn btn--danger" disabled={busy === p.id} onClick={() => void decide(p, false)}>Refuser</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
