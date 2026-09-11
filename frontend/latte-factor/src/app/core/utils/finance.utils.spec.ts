import { daysBetweenInclusive, elapsedDaysInclusive, parseAmount } from './finance.utils';
import { validateCycleDraft } from './cycle-validation';

describe('Finance utilities', () => {
  it('parses Spanish currency amounts and rejects incomplete values', () => {
    expect(parseAmount(' 1.234,50 ')).toBe(1234.5);
    expect(parseAmount('12.50')).toBe(12.5);
    expect(parseAmount('')).toBeNull();
    expect(parseAmount('12,3,4')).toBeNull();
    expect(parseAmount('Infinity')).toBeNull();
  });
  it('counts calendar days across daylight-saving changes', () => {
    expect(daysBetweenInclusive('2026-03-28', '2026-03-30')).toBe(3);
    expect(daysBetweenInclusive('2026-10-24', '2026-10-26')).toBe(3);
    expect(elapsedDaysInclusive('2026-09-10', '2026-09-09')).toBe(0);
  });
  it('validates cycle drafts consistently for setup and settings', () => {
    const draft = {
      salary: '2100',
      fixed: '620',
      savings: '250',
      commitments: '90',
      start: '2026-08-01',
      end: '2026-08-31',
    };
    expect(validateCycleDraft({ ...draft, salary: '0' })).toEqual({
      field: 'salary',
      message: 'La nómina debe ser mayor que 0.',
    });
    expect(validateCycleDraft({ ...draft, end: '2026-07-31' })).toEqual({
      field: 'dates',
      message: 'El final del ciclo debe ser posterior al comienzo.',
    });
    expect(validateCycleDraft(draft)).toEqual({
      salary: 2100,
      fixed: 620,
      savings: 250,
      commitments: 90,
      start: '2026-08-01',
      end: '2026-08-31',
    });
  });
});
