export type Cutoff = '15th' | '30th';

export type PaymentMethod =
  'Maya' | 'Cash' | 'PNB' | 'Maribank' | 'Credit Card' | 'GCash' | 'BDO' | 'BPI' | 'Others';

export interface Bill {
  name: string;
  amount: number;
  day: number;
  method: PaymentMethod;
  active: boolean;
  type: 'Split' | 'Pay';
  savePct: number;
  paysOn: 'Pay' | 'Pay-15' | 'Pay-30';
}
