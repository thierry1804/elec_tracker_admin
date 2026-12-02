import { useAdmin } from '../lib/admin';
import { joinedLabel, planLabel } from '../lib/format';
import { Email } from './ui';
import type { AdminUser } from '../lib/types';

export default function UserRow({ user: u, detailed = false }: { user: AdminUser; detailed?: boolean }) {
  const { openUser } = useAdmin();
  return (
    <li>
      <button type="button" className={`row${detailed ? ' row--detailed' : ''}`} onClick={() => openUser(u.id)}>
        <span className="avatar" aria-hidden>{u.email.slice(0, 1).toUpperCase()}</span>
        <span className="row-main">
          <span className="row-title"><Email value={u.email} /></span>
          <span className="muted small">{joinedLabel(u.createdAt)}</span>
        </span>
        {detailed && (
          <>
            <span className="row-num"><b>{u.usage.compteurs}</b> compteur{u.usage.compteurs > 1 ? 's' : ''}</span>
            <span className="row-num"><b>{u.usage.aiThisMonth}</b> lecture{u.usage.aiThisMonth > 1 ? 's' : ''} IA</span>
          </>
        )}
        <span className={`badge badge--${u.plan}`} title={planLabel(u)}>
          <span className="plan-short">{u.plan === 'premium' ? 'Premium' : 'Gratuit'}</span>
          {detailed && <span className="plan-long">{planLabel(u)}</span>}
        </span>
      </button>
    </li>
  );
}
