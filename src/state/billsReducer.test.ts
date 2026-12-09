import { describe, expect, it } from 'vitest';
import type { Bill } from '../types';
import { billsReducer } from './billsReducer';

const makeBill = (overrides: Partial<Bill> = {}): Bill => ({
  id: 'bill-1',
  name: 'Electricity',
  amount: 2500,
  day: 15,
  method: 'Cash',
  active: true,
  type: 'Pay',
  savePct: 0,
  paysOn: 'Pay',
  ...overrides,
});

describe('billsReducer', () => {
  it('adds a bill with a generated ID', () => {
    const state = Object.freeze([]) as unknown as Bill[];

    const result = billsReducer(state, {
      type: 'add',
      bill: makeBill(),
    });

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Electricity');
    expect(result[0].id).toBeTruthy();
  });

  it('updates a bill without mutating the original state', () => {
    const original = makeBill();

    Object.freeze(original);
    const state = Object.freeze([original]) as unknown as Bill[];

    const result = billsReducer(state, {
      type: 'update',
      id: 'bill-1',
      changes: { amount: 3000 },
    });

    expect(result[0].amount).toBe(3000);
    expect(state[0].amount).toBe(2500);
  });

  it('toggles a bill active status', () => {
    const original = makeBill();

    Object.freeze(original);
    const state = Object.freeze([original]) as unknown as Bill[];

    const result = billsReducer(state, {
      type: 'toggleActive',
      id: 'bill-1',
    });

    expect(result[0].active).toBe(false);
    expect(state[0].active).toBe(true);
  });

  it('removes a bill', () => {
    const original = makeBill();

    Object.freeze(original);
    const state = Object.freeze([original]) as unknown as Bill[];

    const result = billsReducer(state, {
      type: 'remove',
      id: 'bill-1',
    });

    expect(result).toHaveLength(0);
    expect(state).toHaveLength(1);
  });

  it('does not modify a different bill', () => {
    const first = makeBill({ id: 'bill-1' });
    const second = makeBill({
      id: 'bill-2',
      name: 'Internet',
    });

    Object.freeze(first);
    Object.freeze(second);

    const state = Object.freeze([first, second]) as unknown as Bill[];

    const result = billsReducer(state, {
      type: 'update',
      id: 'bill-1',
      changes: { amount: 3000 },
    });

    expect(result[1]).toBe(second);
    expect(result[1].name).toBe('Internet');
  });
});
