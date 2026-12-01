import { useApi } from '../lib/useApi';
import { fmtAr, fmtUsd } from '../lib/format';
import type { Stats } from '../lib/types';

export default function Dashboard({ onUnauth }: { onUnauth: () => void }) {
  const { data, error, loading } = useApi<Stats>('/admin/stats', onUnauth);

  return (
    <>
      <header className="page-head">
        <h1>Tableau de bord</h1>
        <p className="muted">Vue d’ensemble des comptes, des revenus et des coûts.</p>
      </header>
      {loading && !data && <p className="muted" role="status">Chargement…</p>}
      {error && <p className="alert alert--error" role="alert">{error}</p>}
      {data && (
        <>
          {data.payments.pending > 0 && (
            <a className="callout" href="#/paiements">
              <strong>{data.payments.pending}</strong> paiement{data.payments.pending > 1 ? 's' : ''} en attente de validation →
            </a>
          )}
          <section className="grid" aria-label="Indicateurs">
            <Kpi label="Comptes" value={data.users.total} hint={`+${data.users.newThisMonth} ce mois-ci`} />
            <Kpi label="Premium actifs" value={data.users.premium} hint={`${data.users.free} en gratuit`} />
            <Kpi label="Revenus du mois" value={fmtAr(data.payments.revenueMonthAr)} hint={`${fmtAr(data.payments.revenueTotalAr)} au total`} />
            <Kpi label="Compteurs suivis" value={data.compteurs} />
            <Kpi label="Lectures IA du mois" value={data.ai.callsThisMonth} hint={`Coût : ${fmtUsd(data.ai.costUsdThisMonth)}`} />
          </section>
          <section className="panel">
            <h2>Répartition des plans</h2>
            <div className="bar" role="img" aria-label={`${data.users.premium} premium sur ${data.users.total} comptes`}>
              <span style={{ width: `${data.users.total ? (data.users.premium / data.users.total) * 100 : 0}%` }} />
            </div>
            <p className="muted small">
              {data.users.total ? Math.round((data.users.premium / data.users.total) * 100) : 0} % des comptes sont premium.
            </p>
          </section>
        </>
      )}
    </>
  );
}

function Kpi({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="kpi">
      <span className="kpi-label">{label}</span>
      <span className="kpi-value">{typeof value === 'number' ? value.toLocaleString('fr-FR') : value}</span>
      {hint && <span className="kpi-hint muted">{hint}</span>}
    </div>
  );
}
