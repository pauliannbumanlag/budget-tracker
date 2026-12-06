import type { Bill, Cutoff } from '../types';

export function getCutoff(payday: string): Cutoff {
  const day = Number(payday.split('-')[2]);

  return day <= 15 ? '15th' : '30th';
}

export function isBillInCutoff(bill: Bill, cutoff: Cutoff): boolean {
  if (!bill.active) return false;

  if (bill.type === 'Split') return true;

  if (cutoff === '15th') {
    return bill.day >= 15 && bill.day < 30;
  }

  return bill.day < 15 || bill.day >= 30;
}

export function getCutoffAmount(bill: Bill, cutoff: Cutoff): number {
  if (bill.type === 'Pay') {
    return bill.amount;
  }

  if (cutoff === '15th') {
    return bill.amount * (bill.savePct / 100);
  }

  return bill.amount * ((100 - bill.savePct) / 100);
}

export function getBillType(bill: Bill, cutoff: Cutoff): 'Pay' | 'Save' {
  if (bill.paysOn === 'Pay') {
    return 'Pay';
  }

  if (bill.paysOn === 'Pay-15') {
    return cutoff === '15th' ? 'Pay' : 'Save';
  }

  return cutoff === '30th' ? 'Pay' : 'Save';
}

export function billsForCutoff(bills: Bill[], cutoff: Cutoff): Bill[] {
  return bills.filter((bill) => isBillInCutoff(bill, cutoff)).sort((a, b) => a.day - b.day);
}
