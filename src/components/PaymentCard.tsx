import { useRef, useState } from 'react';
import { api, errorMessage } from '../lib/api';
import { useAdmin } from '../lib/admin';
import { ago, fmtAr, fmtDateTime, METHOD_LABELS } from '../lib/format';
import type { Payment } from '../lib/types';
import { Icon, ICONS } from './ui';

const STATUS: Record<Payment['status'], string> = { pending: 'En attente', approved: 'Validé', rejected: 'Refusé' };

/** Une demande de paiement : référence à comparer au SMS, puis validation ou refus en deux gestes. */
export default function PaymentCard({ payment: p }: { payment: Payment }) {
  const { openUser, toast, changed, onUnauth } = useAdmin();
  const [step, setStep] = useState<'idle' | 'approve' | 'reject'>('idle');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const approveBtn = useRef<HTMLButtonElement>(null);
  const rejectBtn = useRef<HTMLButtonElement>(null);
  const back = () => {
    const from = step;
    setStep('idle');
    window.setTimeout(() => (from === 'reject' ? rejectBtn : approveBtn).current?.focus(), 0);
  };

  const decide = async (approve: boolean) => {
    setBusy(true);
    setError(null);
    try {
      const r = await api('POST', `/admin/payments/${p.id}/decision`, { approve, note });
      if (r.status === 401) return onUnauth();
      if (r.status !== 200) return setError(errorMessage(r.data, `Erreur ${r.status}.`));
      toast(approve ? `Premium activé pour ${p.user.email}` : `Demande de ${p.user.email} refusée`);
      changed();
    } catch {
      setError('Serveur injoignable.');
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(p.reference);
      toast('Référence copiée');
    } catch {
      toast('Copie impossible sur cet appareil');
    }
  };

  return (
    <article className={`pay pay--${p.status}`}>
      <div className="pay-top">
        <p className="pay-amount">
          {fmtAr(p.amountAr)}
          <span>
            {p.months} mois · {METHOD_LABELS[p.method] ?? p.method}
          </span>
        </p>
        {p.status !== 'pending' && <span className={`badge badge--${p.status}`}>{STATUS[p.status]}</span>}
      </div>

      <button type="button" className="ref" onClick={() => void copy()} aria-label={`Copier la référence ${p.reference}`}>
        <code>{p.reference}</code>
        <Icon d={ICONS.copy} size={16} />
      </button>

      <p className="pay-who">
        <button type="button" className="link" onClick={() => openUser(p.user.id)}>
          {p.user.email}
        </button>
        <span className="muted" title={fmtDateTime(p.createdAt)}>
          {ago(p.createdAt)}
        </span>
      </p>

      {p.status !== 'pending' && (p.note || p.decidedBy) && (
        <p className="muted small">
          {p.decidedAt && `${STATUS[p.status]} le ${fmtDateTime(p.decidedAt)}`}
          {p.note ? ` · ${p.note}` : ''}
        </p>
      )}

      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}

      {p.status === 'pending' && step === 'idle' && (
        <div className="pay-actions">
          <button ref={approveBtn} type="button" className="btn btn--primary" onClick={() => setStep('approve')}>
            Valider
          </button>
          <button ref={rejectBtn} type="button" className="btn btn--danger" onClick={() => setStep('reject')}>
            Refuser
          </button>
        </div>
      )}
      {p.status === 'pending' && step !== 'idle' && (
        <div className="confirm">
          <p>
            {step === 'approve'
              ? `Le premium sera activé pour ${p.months} mois et le client prévenu par e-mail.`
              : 'La demande sera refusée et le client prévenu par e-mail.'}
          </p>
          <input
            className="input"
            autoFocus={step === 'reject'}
            placeholder={step === 'reject' ? 'Motif (envoyé au client)' : 'Note (facultatif)'}
            aria-label="Note"
            value={note}
            maxLength={255}
            onChange={(e) => setNote(e.target.value)}
          />
          <div className="pay-actions">
            <button key={step} type="button" autoFocus={step === 'approve'} className={`btn ${step === 'approve' ? 'btn--primary' : 'btn--danger-solid'}`} disabled={busy} onClick={() => void decide(step === 'approve')}>
              {busy ? 'Envoi…' : step === 'approve' ? `Confirmer ${fmtAr(p.amountAr)}` : 'Confirmer le refus'}
            </button>
            <button type="button" className="btn" disabled={busy} onClick={back}>
              Annuler
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
