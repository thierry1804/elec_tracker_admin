const nf = new Intl.NumberFormat('fr-FR');
const dateFmt = new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
const dateTimeFmt = new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export const fmtAr = (n: number): string => `${nf.format(Math.round(n))} Ar`;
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
