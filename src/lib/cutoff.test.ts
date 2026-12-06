import { describe, expect, it } from 'vitest';
import type { Bill } from '../types';
import { billsForCutoff, getBillType, getCutoff, getCutoffAmount, isBillInCutoff } from './cutoff';

const makeBill = (overrides: Partial<Bill> = {}): Bill => ({
  name: 'Test bill',
  amount: 1000,
  day: 20,
  method: 'Maribank',
  active: true,
  type: 'Pay',
  savePct: 50,
  paysOn: 'Pay',
  ...overrides,
});

describe('getCutoff', () => {
  it.each([
    ['2026-11-15', '15th'],
    ['2026-12-01', '15th'],
    ['2026-11-16', '30th'],
    ['2026-11-30', '30th'],
  ])('payday %s is the %s cutoff', (payday, expected) => {
    expect(getCutoff(payday)).toBe(expected);
  });
});

describe('isBillInCutoff', () => {
  it.each([
    [14, 'Pay', false, true],
    [15, 'Pay', true, false],
    [29, 'Pay', true, false],
    [30, 'Pay', false, true],
    [31, 'Pay', false, true],
    [5, 'Split', true, true],
    [20, 'Split', true, true],
    [31, 'Split', true, true],
  ] as const)('day %i (%s bill)', (day, type, in15, in30) => {
    const bill = makeBill({ day, type });
    expect(isBillInCutoff(bill, '15th')).toBe(in15);
    expect(isBillInCutoff(bill, '30th')).toBe(in30);
  });

  it('never includes an inactive bill', () => {
    const bill = makeBill({ active: false, type: 'Split' });
    expect(isBillInCutoff(bill, '15th')).toBe(false);
    expect(isBillInCutoff(bill, '30th')).toBe(false);
  });
});

describe('getCutoffAmount', () => {
  it('returns the full amount for a Pay bill', () => {
    const bill = makeBill({ amount: 1000, type: 'Pay' });
    expect(getCutoffAmount(bill, '15th')).toBe(1000);
    expect(getCutoffAmount(bill, '30th')).toBe(1000);
  });

  it('splits a Split bill by savePct', () => {
    const bill = makeBill({ amount: 1000, type: 'Split', savePct: 60 });
    expect(getCutoffAmount(bill, '15th')).toBeCloseTo(600);
    expect(getCutoffAmount(bill, '30th')).toBeCloseTo(400);
  });
});

describe('getBillType', () => {
  it.each([
    ['Pay', '15th', 'Pay'],
    ['Pay', '30th', 'Pay'],
    ['Pay-15', '15th', 'Pay'],
    ['Pay-15', '30th', 'Save'],
    ['Pay-30', '15th', 'Save'],
    ['Pay-30', '30th', 'Pay'],
  ] as const)('paysOn %s in the %s cutoff is %s', (paysOn, cutoff, expected) => {
    expect(getBillType(makeBill({ paysOn }), cutoff)).toBe(expected);
  });
});

describe('billsForCutoff', () => {
  const bills = [
    makeBill({ name: 'C', day: 25, type: 'Split' }),
    makeBill({ name: 'A', day: 3, type: 'Split' }),
    makeBill({ name: 'B', day: 18, type: 'Split' }),
    makeBill({ name: 'Off', day: 10, active: false }),
  ];

  it('keeps only bills in the cutoff, sorted by day', () => {
    expect(billsForCutoff(bills, '15th').map((b) => b.name)).toEqual(['A', 'B', 'C']);
  });

  it('does not mutate the input array', () => {
    const before = bills.map((b) => b.name);
    billsForCutoff(bills, '30th');
    expect(bills.map((b) => b.name)).toEqual(before);
  });
});
