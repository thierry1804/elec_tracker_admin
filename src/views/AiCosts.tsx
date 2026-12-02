import { useAdmin } from '../lib/admin';
import { useApi } from '../lib/useApi';
import { fmtUsd } from '../lib/format';
import type { AiUsageRow } from '../lib/types';
import { Async, Email, Empty } from '../components/ui';

export default function AiCosts() {
  const { onUnauth, version, openUser } = useAdmin();
  const res = useApi<{ items: AiUsageRow[] }>('/admin/ai-usage', onUnauth, version);

  return (
    <>
      <header className="page-head">
        <h1>Coûts IA</h1>
        <p className="muted">Lectures de compteur par IA du mois, par compte (estimation d’après les jetons facturés).</p>
      </header>
      <Async res={res}>
        {(d) => {
          if (d.items.length === 0) return <Empty title="Aucune lecture ce mois-ci" />;
          const total = d.items.reduce((s, r) => s + r.costUsd, 0);
          const calls = d.items.reduce((s, r) => s + r.calls, 0);
          const max = Math.max(0.0001, ...d.items.map((r) => r.costUsd));
          return (
            <>
              <div className="panel panel--summary">
                <p className="figure">{fmtUsd(total)}<span> · {calls} lecture{calls > 1 ? 's' : ''} · {d.items.length} compte{d.items.length > 1 ? 's' : ''}</span></p>
              </div>
              <ul className="list list--table">
                {d.items.map((r) => (
                  <li key={r.id}>
                    <button type="button" className="row row--ai" onClick={() => openUser(r.id)}>
                      <span className="row-main"><span className="row-title"><Email value={r.email} /></span><span className="muted small">{r.calls} lecture{r.calls > 1 ? 's' : ''}</span></span>
                      <span className="meter" aria-hidden><span style={{ width: `${(r.costUsd / max) * 100}%` }} /></span>
                      <span className="row-cost">{fmtUsd(r.costUsd)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          );
        }}
      </Async>
    </>
  );
}
