export type Cutoff = '15th' | '30th';

export type PaymentMethod =
  'Maya' | 'Cash' | 'PNB' | 'Maribank' | 'Credit Card' | 'GCash' | 'BDO' | 'BPI' | 'Others';

export const SPENDABLE_ACCOUNTS = ['Cash', 'Maribank', 'PNB', 'Maya'] as const;
export type SpendableAccount = (typeof SPENDABLE_ACCOUNTS)[number];
export type Account = SpendableAccount | 'Lock Funds';

export interface Bill {
  id: string;
  name: string;
  amount: number;
  day: number;
  method: PaymentMethod;
  active: boolean;
  type: 'Split' | 'Pay';
  savePct: number;
  paysOn: 'Pay' | 'Pay-15' | 'Pay-30';
}

export interface LedgerEntry {
  date: string;
  account: Account;
  jar: string;
  description: string;
  amount: number;
}
