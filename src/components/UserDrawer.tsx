import { useEffect, useRef, useState } from 'react';
import { api, errorMessage } from '../lib/api';
import { useAdmin } from '../lib/admin';
import { useApi } from '../lib/useApi';
import { addMonths, fmtAr, fmtDate, METHOD_LABELS, planLabel } from '../lib/format';
import type { AdminUser, Payment } from '../lib/types';
import { Async, Icon, ICONS, PlanBadge } from './ui';

type Detail = AdminUser & { payments: Omit<Payment, 'user'>[] };
type Change = { body: { plan: 'free' | 'premium'; months?: number }; text: string; done: string; danger?: boolean };
const STATUS: Record<Payment['status'], string> = { pending: 'En attente', approved: 'Validé', rejected: 'Refusé' };

/** Fiche d'un compte : plan, consommation, paiements, et changement de plan. */
export default function UserDrawer({ id, onClose }: { id: number; onClose: () => void }) {
  const { onUnauth, toast, changed, version } = useAdmin();
  const res = useApi<Detail>(`/admin/users/${id}`, onUnauth, version);
  const close = useRef<HTMLButtonElement>(null);
  const [pending, setPending] = useState<Change | null>(null);
  const panel = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onClose();
      if (e.key !== 'Tab' || !panel.current) return;
      // Le focus reste dans la fiche tant qu'elle est ouverte.
      const nodes = [...panel.current.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input')];
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && (document.activeElement === first || !panel.current.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !panel.current.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    document.body.classList.add('locked');
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.classList.remove('locked');
      previous?.focus();
    };
  }, [onClose]);

  const ask = (change: Change, button: HTMLButtonElement) => {
    trigger.current = button;
    setError(null);
    setPending(change);
  };
  const cancel = () => {
    setPending(null);
    window.setTimeout(() => trigger.current?.focus(), 0);
  };

  const setPlan = async ({ body, done }: Change) => {
    setBusy(true);
    setError(null);
    try {
      const r = await api('POST', `/admin/users/${id}/plan`, body);
      if (r.status === 401) return onUnauth();
      if (r.status !== 200) return setError(errorMessage(r.data, `Erreur ${r.status}.`));
      setPending(null);
      close.current?.focus();
      toast(done);
      changed();
    } catch {
      setError('Serveur injoignable.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="drawer-layer">
      <div className="drawer-veil" onClick={onClose} />
      <aside ref={panel} className="drawer" role="dialog" aria-modal="true" aria-label="Fiche du compte">
        <button ref={close} type="button" className="drawer-close" onClick={onClose} aria-label="Fermer la fiche">
          <Icon d={ICONS.close} />
        </button>
        <Async res={res}>
          {(u) => (
            <>
              <header className="drawer-head">
                <span className="avatar" aria-hidden>
                  {u.email.slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <h2>{u.email}</h2>
                  <p className="muted">Inscrit le {fmtDate(u.createdAt)}{u.isAdmin ? ' · administrateur' : ''}</p>
                </div>
              </header>
              <PlanBadge plan={u.plan} label={planLabel(u)} />

              <dl className="facts">
                <div>
                  <dt>Compteurs</dt>
                  <dd>
                    {u.usage.compteurs}
                    <span>{u.limits.maxCompteurs != null ? ` sur ${u.limits.maxCompteurs}` : ' · illimité'}</span>
                  </dd>
                  <Gauge value={u.usage.compteurs} max={u.limits.maxCompteurs} />
                </div>
                <div>
                  <dt>Lectures IA ce mois</dt>
                  <dd>
                    {u.usage.aiThisMonth}
                    <span>{u.limits.aiPerMonth != null ? ` sur ${u.limits.aiPerMonth}` : ' · illimité'}</span>
                  </dd>
                  <Gauge value={u.usage.aiThisMonth} max={u.limits.aiPerMonth} />
                </div>
              </dl>

              <h3>Changer le plan</h3>
              {error && <p className="alert" role="alert">{error}</p>}
              <PlanActions user={u} busy={busy} ask={ask} />
              {pending && (
                <div className="confirm">
                  <p>{pending.text}</p>
                  <div className="pay-actions">
                    <button type="button" autoFocus key={pending.text} className={`btn ${pending.danger ? 'btn--danger-solid' : 'btn--primary'}`} disabled={busy} onClick={() => void setPlan(pending)}>
                      {busy ? 'Envoi…' : 'Confirmer'}
                    </button>
                    <button type="button" className="btn" disabled={busy} onClick={cancel}>Annuler</button>
                  </div>
                </div>
              )}

              <h3>Paiements</h3>
              {u.payments.length === 0 ? (
                <p className="muted">Aucune demande de paiement.</p>
              ) : (
                <ul className="history">
                  {u.payments.map((p) => (
                    <li key={p.id}>
                      <span><strong>{fmtAr(p.amountAr)}</strong> · {p.months} mois · {METHOD_LABELS[p.method] ?? p.method}</span>
                      <span className={`badge badge--${p.status}`}>{STATUS[p.status]}</span>
                      <span className="muted small">{fmtDate(p.createdAt)} · {p.reference}{p.note ? ` · ${p.note}` : ''}</span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </Async>
      </aside>
    </div>
  );
}

function PlanActions({ user: u, busy, ask }: { user: Detail; busy: boolean; ask: (c: Change, b: HTMLButtonElement) => void }) {
  const openEnded = u.plan === 'premium' && !u.planUntil;
  const base = u.plan === 'premium' && u.planUntil ? new Date(u.planUntil) : new Date();
  const grant = (months: number, name: string): Change => ({
    body: { plan: 'premium', months },
    text: `Premium jusqu’au ${fmtDate(addMonths(base, months).toISOString())} pour ${u.email}.`,
    done: `${name} de premium ajouté`,
  });
  return (
    <>
      {openEnded && <p className="muted small">Premium sans échéance : il n’y a pas de durée à ajouter.</p>}
      <div className="plan-actions">
        {!openEnded && (
          <>
            <button type="button" className="btn" disabled={busy} onClick={(e) => ask(grant(1, '1 mois'), e.currentTarget)}>+ 1 mois</button>
            <button type="button" className="btn" disabled={busy} onClick={(e) => ask(grant(12, '1 an'), e.currentTarget)}>+ 1 an</button>
            <button type="button" className="btn" disabled={busy} onClick={(e) => ask({ body: { plan: 'premium' }, text: `Premium sans échéance pour ${u.email}.`, done: 'Premium sans échéance' }, e.currentTarget)}>Sans échéance</button>
          </>
        )}
        {u.plan === 'premium' && (
          <button type="button" className="btn btn--danger" disabled={busy} onClick={(e) => ask({ body: { plan: 'free' }, text: 'Le compte repasse en gratuit : 1 compteur et 5 lectures IA par mois. Ses données restent ; au-delà d’un compteur, il ne pourra pas en ajouter.', done: 'Compte repassé en gratuit', danger: true }, e.currentTarget)}>Repasser en gratuit</button>
        )}
      </div>
    </>
  );
}

function Gauge({ value, max }: { value: number; max: number | null }) {
  if (max == null) return null;
  const ratio = value / Math.max(1, max);
  const level = ratio >= 1 ? 'full' : ratio >= 0.7 ? 'near' : 'ok';
  return (
    <span className={`gauge gauge--${level}`} aria-hidden>
      <span style={{ width: `${Math.min(100, ratio * 100)}%` }} />
    </span>
  );
}
