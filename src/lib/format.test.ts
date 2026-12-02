import { describe, expect, it } from 'vitest';
import { addMonths, ago, fmtAr, joinedLabel, planLabel, revenueByMonth } from './format';

describe('fmtAr', () => {
  it('sépare les milliers et arrondit', () => {
    expect(fmtAr(12000.4).replace(/\s/g, ' ')).toBe('12 000 Ar');
  });
});

describe('planLabel', () => {
  it('décrit les trois états', () => {
    expect(planLabel({ plan: 'free', planUntil: null })).toBe('Gratuit');
    expect(planLabel({ plan: 'premium', planUntil: null })).toBe('Premium · sans échéance');
    expect(planLabel({ plan: 'premium', planUntil: '2027-01-12T00:00:00Z' })).toContain('jusqu’au');
  });
});

describe('ago', () => {
  const now = new Date('2026-12-02T12:00:00Z');
  it('exprime l’ancienneté puis la date', () => {
    expect(ago('2026-12-02T11:59:40Z', now)).toBe('à l’instant');
    expect(ago('2026-12-02T11:30:00Z', now)).toBe('il y a 30 min');
    expect(ago('2026-12-02T09:00:00Z', now)).toBe('il y a 3 h');
    expect(ago('2026-11-30T12:00:00Z', now)).toBe('il y a 2 j');
    expect(ago('2026-10-01T12:00:00Z', now)).toContain('2026');
  });
});

describe('revenueByMonth', () => {
  const now = new Date(2026, 11, 15);
  it('additionne les paiements validés par mois et ignore le reste', () => {
    const r = revenueByMonth(
      [
        { status: 'approved', amountAr: 4000, decidedAt: new Date(2026, 11, 2).toISOString() },
        { status: 'approved', amountAr: 12000, decidedAt: new Date(2026, 11, 9).toISOString() },
        { status: 'approved', amountAr: 40000, decidedAt: new Date(2026, 9, 3).toISOString() },
        { status: 'rejected', amountAr: 999, decidedAt: new Date(2026, 11, 3).toISOString() },
        { status: 'approved', amountAr: 5, decidedAt: new Date(2025, 0, 3).toISOString() },
      ],
      3,
      now,
    );
    expect(r.map((m) => m.amount)).toEqual([40000, 0, 16000]);
  });
});

describe('addMonths et joinedLabel', () => {
  it('calcule la même échéance que le serveur', () => {
    expect(addMonths(new Date('2027-01-31T10:00:00Z'), 1).toISOString()).toBe('2027-03-03T10:00:00.000Z');
    expect(addMonths(new Date('2027-03-31T10:00:00Z'), 1).toISOString()).toBe('2027-05-01T10:00:00.000Z');
    expect(addMonths(new Date('2026-12-15T10:00:00Z'), 12).toISOString()).toBe('2027-12-15T10:00:00.000Z');
  });
  it('écrit « le » devant une date', () => {
    const now = new Date('2026-12-02T12:00:00Z');
    expect(joinedLabel('2026-12-02T09:00:00Z', now)).toBe('Inscrit il y a 3 h');
    expect(joinedLabel('2026-10-01T12:00:00Z', now)).toContain('Inscrit le ');
  });
});
