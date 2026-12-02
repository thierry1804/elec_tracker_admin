const nf = new Intl.NumberFormat('fr-FR');
const dateFmt = new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
const dateTimeFmt = new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
const monthFmt = new Intl.DateTimeFormat('fr-FR', { month: 'short' });

export const fmtInt = (n: number): string => nf.format(Math.round(n));
export const fmtAr = (n: number): string => `${fmtInt(n)} Ar`;
export const fmtUsd = (n: number): string => `${n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })} $`;
export const fmtDate = (iso: string): string => dateFmt.format(new Date(iso));
export const fmtDateTime = (iso: string): string => dateTimeFmt.format(new Date(iso));

export const METHOD_LABELS: Record<string, string> = {
  mvola: 'MVola',
  orange_money: 'Orange Money',
  airtel_money: 'Airtel Money',
  autre: 'Autre',
};

/** « Premium · jusqu'au 12 janv. 2027 », « Premium · sans échéance » ou « Gratuit ». */
export function planLabel(u: { plan: string; planUntil: string | null }): string {
  if (u.plan !== 'premium') return 'Gratuit';
  return u.planUntil ? `Premium · jusqu’au ${fmtDate(u.planUntil)}` : 'Premium · sans échéance';
}

/** « à l'instant », « il y a 5 min », « il y a 3 h », « il y a 2 j », puis la date. */
export function ago(iso: string, now: Date = new Date()): string {
  const s = Math.max(0, (now.getTime() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'à l’instant';
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
  if (s < 86_400) return `il y a ${Math.floor(s / 3600)} h`;
  if (s < 7 * 86_400) return `il y a ${Math.floor(s / 86_400)} j`;
  return fmtDate(iso);
}

/** Ajoute des mois comme le serveur (PHP « +N months », en UTC) : le 31 janvier + 1 mois déborde au début de mars. */
export function addMonths(date: Date, months: number): Date {
  const d = new Date(date);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d;
}

/** « Inscrit il y a 3 h » ou « Inscrit le 20 nov. 2026 ». */
export function joinedLabel(iso: string, now: Date = new Date()): string {
  const a = ago(iso, now);
  return /^(il y a|à )/.test(a) ? `Inscrit ${a}` : `Inscrit le ${a}`;
}

export interface MonthAmount {
  key: string;
  label: string;
  amount: number;
}

/** Montants validés des `count` derniers mois (mois courant inclus), du plus ancien au plus récent. */
export function revenueByMonth(
  payments: { status: string; amountAr: number; decidedAt: string | null }[],
  count = 6,
  now: Date = new Date(),
): MonthAmount[] {
  const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}`;
  const months = Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1);
    return { key: key(d), label: monthFmt.format(d), amount: 0 };
  });
  const byKey = new Map(months.map((m) => [m.key, m]));
  for (const p of payments) {
    if (p.status !== 'approved' || !p.decidedAt) continue;
    const m = byKey.get(key(new Date(p.decidedAt)));
    if (m) m.amount += p.amountAr;
  }
  return months;
}
