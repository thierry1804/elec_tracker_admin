import { useApi } from '../lib/useApi';
import { fmtUsd } from '../lib/format';
import type { AiUsageRow } from '../lib/types';

export default function AiCosts({ onUnauth }: { onUnauth: () => void }) {
  const { data, error, loading } = useApi<{ items: AiUsageRow[] }>('/admin/ai-usage', onUnauth);
  const total = data?.items.reduce((s, r) => s + r.costUsd, 0) ?? 0;
  const max = Math.max(0.0001, ...(data?.items.map((r) => r.costUsd) ?? []));

  return (
    <>
      <header className="page-head">
        <h1>Coûts IA</h1>
        <p className="muted">Lectures de compteur par IA du mois en cours, par compte (estimation d’après les jetons facturés).</p>
      </header>
      {loading && !data && <p className="muted" role="status">Chargement…</p>}
      {error && <p className="alert alert--error" role="alert">{error}</p>}
      {data && data.items.length === 0 && <p className="empty">Aucune lecture ce mois-ci.</p>}
      {data && data.items.length > 0 && (
        <>
          <p><strong>{fmtUsd(total)}</strong> <span className="muted">au total ce mois-ci</span></p>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Compte</th><th>Lectures</th><th>Coût</th><th /></tr></thead>
              <tbody>
                {data.items.map((r) => (
                  <tr key={r.id}>
                    <td>{r.email}</td>
                    <td>{r.calls}</td>
                    <td>{fmtUsd(r.costUsd)}</td>
                    <td className="bar-cell"><div className="bar bar--thin" aria-hidden><span style={{ width: `${(r.costUsd / max) * 100}%` }} /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
