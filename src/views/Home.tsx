import { useEffect, useState } from 'react';
import { useAdmin } from '../lib/admin';
import { useApi } from '../lib/useApi';
import { fmtAr, fmtInt, fmtUsd, revenueByMonth } from '../lib/format';
import type { AdminUser, Payment } from '../lib/types';
import { Async, Empty, Icon, ICONS, Rollers } from '../components/ui';
import PaymentCard from '../components/PaymentCard';
import UserRow from '../components/UserRow';

/** Accueil : trouver un compte, traiter les paiements en attente, lire l'activité. */
export default function Home() {
  const { onUnauth, version, stats } = useAdmin();
  const pending = useApi<{ items: Payment[] }>('/admin/payments?status=pending&limit=50', onUnauth, version);
  const approved = useApi<{ items: Payment[] }>('/admin/payments?status=approved&limit=200', onUnauth, version);
  const recent = useApi<{ total: number; items: AdminUser[] }>('/admin/users?limit=5', onUnauth, version);

  return (
    <>
      <QuickSearch />
      <div className="home">
        <section className="home-queue" aria-labelledby="queue-title">
          <h2 id="queue-title">
            À valider
            {pending.data && pending.data.items.length > 0 && <span className="count">{pending.data.items.length}</span>}
          </h2>
          <Async res={pending}>
            {(d) =>
              d.items.length === 0 ? (
                <Empty title="Rien à valider" text="Les nouvelles demandes apparaissent ici, et vous recevez un e-mail." />
              ) : (
                <div className="queue">
                  {[...d.items].reverse().map((p) => <PaymentCard key={p.id} payment={p} />)}
                </div>
              )
            }
          </Async>
        </section>

        <section className="home-activity" aria-labelledby="activity-title">
          <h2 id="activity-title">Activité</h2>
          <Async res={stats}>
            {(s) => (
              <>
                <div className="panel">
                  <p className="panel-label">Encaissé ce mois-ci</p>
                  <Rollers value={fmtInt(s.payments.revenueMonthAr)} unit="Ar" />
                  <p className="muted small">{fmtAr(s.payments.revenueTotalAr)} depuis le début</p>
                  {approved.data && <Revenue payments={approved.data.items} />}
                </div>
                <div className="panel">
                  <p className="panel-label">Comptes</p>
                  <p className="figure">{s.users.total}<span> dont {s.users.newThisMonth} nouveau{s.users.newThisMonth > 1 ? 'x' : ''} ce mois-ci</span></p>
                  <p className="muted small">{s.compteurs} compteurs suivis au total</p>
                  <div className="split" role="img" aria-label={`${s.users.premium} premium, ${s.users.free} gratuits`}>
                    {s.users.premium > 0 && <span className="split-premium" style={{ flexGrow: s.users.premium }} />}
                    {s.users.free > 0 && <span className="split-free" style={{ flexGrow: s.users.free }} />}
                  </div>
                  <p className="legend"><span><i className="dot dot--premium" /> {s.users.premium} premium</span><span><i className="dot" /> {s.users.free} gratuits</span></p>
                </div>
                <a className="panel panel--link" href="#/ia">
                  <p className="panel-label">Lecture IA ce mois-ci</p>
                  <p className="figure">{fmtUsd(s.ai.costUsdThisMonth)}<span> · {s.ai.callsThisMonth} lecture{s.ai.callsThisMonth > 1 ? 's' : ''}</span></p>
                </a>
              </>
            )}
          </Async>
          <h2>Dernières inscriptions</h2>
          <Async res={recent}>
            {(d) => d.items.length === 0 ? <Empty title="Aucun compte" /> : <ul className="list">{d.items.map((u) => <UserRow key={u.id} user={u} />)}</ul>}
          </Async>
        </section>
      </div>
    </>
  );
}

function Revenue({ payments }: { payments: Payment[] }) {
  const months = revenueByMonth(payments, 6);
  const max = Math.max(1, ...months.map((m) => m.amount));
  return (
    <ul className="chart" aria-label="Montants validés sur six mois">
      {months.map((m) => (
        <li key={m.key} title={`${m.label} : ${fmtAr(m.amount)}`}>
          <span className="chart-value">{m.amount ? `${fmtInt(m.amount / 1000)} k` : ''}</span>
          <span className="chart-bar"><span style={{ height: `${(m.amount / max) * 100}%` }} /></span>
          <span className="chart-label">{m.label}</span>
          <span className="sr-only">{fmtAr(m.amount)}</span>
        </li>
      ))}
    </ul>
  );
}

function QuickSearch() {
  const { onUnauth, version } = useAdmin();
  const [q, setQ] = useState('');
  const [term, setTerm] = useState('');
  useEffect(() => {
    const t = window.setTimeout(() => setTerm(q.trim()), 250);
    return () => window.clearTimeout(t);
  }, [q]);

  return (
    <div className="search-block">
      <label className="search">
        <Icon d={ICONS.search} />
        <input type="search" placeholder="Trouver un compte par e-mail" aria-label="Trouver un compte par e-mail" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      {term && <SearchResults key={term} term={term} onUnauth={onUnauth} version={version} />}
    </div>
  );
}

function SearchResults({ term, onUnauth, version }: { term: string; onUnauth: () => void; version: number }) {
  const res = useApi<{ total: number; items: AdminUser[] }>(`/admin/users?limit=6&q=${encodeURIComponent(term)}`, onUnauth, version);
  return (
    <div className="search-results">
      <Async res={res}>
        {(d) => d.items.length === 0 ? <p className="muted pad">Aucun compte ne correspond à « {term} ».</p> : (
          <>
            <ul className="list">{d.items.map((u) => <UserRow key={u.id} user={u} />)}</ul>
            {d.total > d.items.length && <p className="muted small pad">{d.total - d.items.length} autres résultats dans Comptes.</p>}
          </>
        )}
      </Async>
    </div>
  );
}
