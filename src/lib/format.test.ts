import { describe, expect, it } from 'vitest';
import { fmtAr, planLabel } from './format';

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
