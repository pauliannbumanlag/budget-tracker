import type { Account, LedgerEntry } from '../types';
import { billsForCutoff, getCutoffAmount } from './cutoff';

export function roundMoney(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function accountBalance(ledger: LedgerEntry[], account: Account): number {
  const balance = ledger
    .filter((entry) => entry.account === account)
    .reduce((sum, entry) => sum + entry.amount, 0);

  return roundMoney(balance);
}

export function availableFunds(ledger: LedgerEntry[]): number {
  const accounts: Account[] = ['Cash', 'Maribank', 'PNB', 'Maya'];

  const total = accounts.reduce((sum, account) => sum + accountBalance(ledger, account), 0);

  return roundMoney(total);
}

export function cutoffTotals(
  bills: Parameters<typeof billsForCutoff>[0],
  cutoff: Parameters<typeof billsForCutoff>[1],
  paid: Record<string, boolean>,
) {
  const selectedBills = billsForCutoff(bills, cutoff);

  const total = roundMoney(
    selectedBills.reduce((sum, bill) => sum + getCutoffAmount(bill, cutoff), 0),
  );

  const paidTotal = roundMoney(
    selectedBills.reduce(
      (sum, bill) => sum + (paid[bill.name] ? getCutoffAmount(bill, cutoff) : 0),
      0,
    ),
  );

  return {
    total,
    paid: paidTotal,
    remaining: roundMoney(total - paidTotal),
  };
}

export function calcGrind(remaining: number, available: number): number {
  return roundMoney(Math.max(0, remaining - available));
}

export function daysLeft(today: string, nextPayday: string): number {
  const toUtcDate = (date: string): number => {
    const [year, month, day] = date.split('-').map(Number);
    return Date.UTC(year, month - 1, day);
  };

  const difference = (toUtcDate(nextPayday) - toUtcDate(today)) / 86_400_000;

  return Math.max(0, difference);
}

export function dailyTarget(grind: number, daysLeft: number): number {
  if (daysLeft <= 0) {
    return roundMoney(grind);
  }

  return roundMoney(grind / daysLeft);
}
