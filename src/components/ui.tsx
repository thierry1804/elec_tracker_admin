import type { ReactNode } from 'react';
import type { Loaded } from '../lib/useApi';

export const Icon = ({ d, size = 20 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

export const ICONS = {
  home: 'M3 11.5 12 4l9 7.5M5.5 10v10h13V10',
  pay: 'M3 7h18v10H3zM3 11h18M7 15h4',
  users: 'M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20M9.5 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M21 20v-1.5a4 4 0 0 0-3-3.9M16 3.6a3.5 3.5 0 0 1 0 6.8',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-4-4',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  close: 'M6 6l12 12M18 6 6 18',
  out: 'M14 8V5H5v14h9v-3M10 12h11M18 9l3 3-3 3',
  bolt: 'M13.5 3 6 13.5h5L10 21l8-11h-5.2z',
};

/** Adresse e-mail qui, faute de place, passe à la ligne avant « @ » plutôt qu'au milieu d'un mot. */
export function Email({ value }: { value: string }) {
  const at = value.indexOf('@');
  if (at < 0) return <>{value}</>;
  return (
    <>
      {value.slice(0, at)}
      <wbr />
      {value.slice(at)}
    </>
  );
}

export function Rollers({ value, unit }: { value: string; unit?: string }) {
  return (
    <span className="rollers" role="img" aria-label={`${value} ${unit ?? ''}`.trim()}>
      {[...value].map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={i} className="roller" aria-hidden>
            {ch}
          </span>
        ) : (
          <span key={i} className="roller-gap" aria-hidden>
            {ch.trim()}
          </span>
        ),
      )}
      {unit && (
        <span className="roller-unit" aria-hidden>
          {unit}
        </span>
      )}
    </span>
  );
}

/** Erreur, premier chargement, ou contenu. */
export function Async<T>({ res, children }: { res: Loaded<T>; children: (data: T) => ReactNode }) {
  if (res.error)
    return (
      <div className="alert" role="alert">
        <span>{res.error}</span>
        <button type="button" className="btn" onClick={res.reload}>
          Réessayer
        </button>
      </div>
    );
  if (!res.data)
    return (
      <div className="skeleton" role="status" aria-label="Chargement">
        <span />
        <span />
        <span />
      </div>
    );
  return <>{children(res.data)}</>;
}

export const Empty = ({ title, text }: { title: string; text?: string }) => (
  <div className="empty">
    <p className="empty-title">{title}</p>
    {text && <p className="muted">{text}</p>}
  </div>
);

export const PlanBadge = ({ plan, label }: { plan: string; label: string }) => <span className={`badge badge--${plan}`}>{label}</span>;
