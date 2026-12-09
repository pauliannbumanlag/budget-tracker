import { describe, expect, it } from 'vitest';
import {
  roundMoney,
  accountBalance,
  availableFunds,
  cutoffTotals,
  calcGrind,
  daysLeft,
  dailyTarget,
} from './money';

import type { Bill, LedgerEntry } from '../types';

describe('roundMoney', () => {
  it('rounds to two decimal places', () => {
    expect(roundMoney(10.126)).toBe(10.13);
    expect(roundMoney(10.124)).toBe(10.12);
  });

  it('handles floating-point addition', () => {
    expect(roundMoney(0.1 + 0.2)).toBe(0.3);
  });
});

describe('accountBalance', () => {
  const ledger: LedgerEntry[] = [
    {
      date: '2026-12-01',
      account: 'Cash',
      jar: 'Daily',
      description: 'Deposit',
      amount: 1000,
    },
    {
      date: '2026-12-02',
      account: 'Cash',
      jar: 'Daily',
      description: 'Expense',
      amount: -200,
    },
    {
      date: '2026-12-02',
      account: 'Maya',
      jar: 'Savings',
      description: 'Deposit',
      amount: 500,
    },
  ];

  it('sums transactions for the specified account', () => {
    expect(accountBalance(ledger, 'Cash')).toBe(800);
    expect(accountBalance(ledger, 'Maya')).toBe(500);
  });

  it('returns zero for an account without transactions', () => {
    expect(accountBalance(ledger, 'PNB')).toBe(0);
  });
});

describe('availableFunds', () => {
  const ledger: LedgerEntry[] = [
    {
      date: '2026-12-01',
      account: 'Cash',
      jar: 'Daily',
      description: 'Cash',
      amount: 1000,
    },
    {
      date: '2026-12-01',
      account: 'Maribank',
      jar: 'Savings',
      description: 'Bank',
      amount: 2000,
    },
    {
      date: '2026-12-01',
      account: 'PNB',
      jar: 'Payroll',
      description: 'Bank',
      amount: 3000,
    },
    {
      date: '2026-12-01',
      account: 'Maya',
      jar: 'Savings',
      description: 'Wallet',
      amount: 4000,
    },
    {
      date: '2026-12-01',
      account: 'Lock Funds',
      jar: 'Savings',
      description: 'Locked',
      amount: 5000,
    },
  ];

  it('includes available accounts but excludes Lock Funds', () => {
    expect(availableFunds(ledger)).toBe(10000);
  });
});

describe('cutoffTotals', () => {
  const bills: Bill[] = [
    {
      name: 'Rent',
      amount: 10000,
      day: 15,
      method: 'Cash',
      active: true,
      type: 'Pay',
      savePct: 0,
      paysOn: 'Pay',
    },
    {
      name: 'Internet',
      amount: 1500,
      day: 30,
      method: 'Cash',
      active: true,
      type: 'Pay',
      savePct: 0,
      paysOn: 'Pay',
    },
    {
      name: 'Electricity',
      amount: 2000,
      day: 20,
      method: 'Maya',
      active: false,
      type: 'Pay',
      savePct: 0,
      paysOn: 'Pay',
    },
  ];

  it('returns total, paid, and remaining for the selected cutoff', () => {
    expect(cutoffTotals(bills, '15th', { Rent: true })).toEqual({
      total: 10000,
      paid: 10000,
      remaining: 0,
    });
  });

  it('returns zero paid when no bills are marked paid', () => {
    expect(cutoffTotals(bills, '15th', {})).toEqual({
      total: 10000,
      paid: 0,
      remaining: 10000,
    });
  });

  it('includes a bill when it becomes active', () => {
    const inactiveBill: Bill = {
      name: 'Electricity',
      amount: 2000,
      day: 20,
      method: 'Maya',
      active: false,
      type: 'Pay',
      savePct: 0,
      paysOn: 'Pay',
    };

    expect(cutoffTotals([inactiveBill], '15th', {}).total).toBe(0);

    inactiveBill.active = true;

    expect(cutoffTotals([inactiveBill], '15th', {}).total).toBe(2000);
  });

  it('includes only bills belonging to the selected cutoff', () => {
    expect(cutoffTotals(bills, '30th', {})).toEqual({
      total: 1500,
      paid: 0,
      remaining: 1500,
    });
  });

  it('calculates Split bills according to savePct', () => {
    const splitBill: Bill = {
      name: 'Savings',
      amount: 1000,
      day: 20,
      method: 'Cash',
      active: true,
      type: 'Split',
      savePct: 60,
      paysOn: 'Pay',
    };

    expect(cutoffTotals([splitBill], '15th', {}).total).toBe(600);

    expect(cutoffTotals([splitBill], '30th', {}).total).toBe(400);
  });

  it('ignores paid bills outside the selected cutoff', () => {
    expect(
      cutoffTotals(bills, '15th', {
        Rent: true,
        Internet: true,
      }),
    ).toEqual({
      total: 10000,
      paid: 10000,
      remaining: 0,
    });
  });
});

describe('calcGrind', () => {
  it('calculates the remaining amount after available funds', () => {
    expect(calcGrind(39218.97, 10176.17)).toBe(29042.8);
  });

  it('never returns a negative amount', () => {
    expect(calcGrind(1000, 1500)).toBe(0);
  });
});

describe('daysLeft', () => {
  it('calculates days within the same month', () => {
    expect(daysLeft('2026-12-01', '2026-12-15')).toBe(14);
  });

  it('calculates days across different months', () => {
    expect(daysLeft('2026-11-27', '2026-12-15')).toBe(18);
  });

  it('returns zero on payday', () => {
    expect(daysLeft('2026-12-15', '2026-12-15')).toBe(0);
  });

  it('never returns negative days', () => {
    expect(daysLeft('2026-12-20', '2026-12-15')).toBe(0);
  });

  it('calculates days across a year boundary', () => {
    expect(daysLeft('2026-12-31', '2027-01-15')).toBe(15);
  });
});

describe('dailyTarget', () => {
  it('divides GRIND by remaining days', () => {
    expect(dailyTarget(1000, 10)).toBe(100);
  });

  it('returns the whole GRIND when days left is zero', () => {
    expect(dailyTarget(1000, 0)).toBe(1000);
  });
});
