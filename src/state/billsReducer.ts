import type { Bill } from '../types';

export type BillsAction =
  | {
      type: 'add';
      bill: Omit<Bill, 'id'>;
    }
  | {
      type: 'update';
      id: string;
      changes: Partial<Omit<Bill, 'id'>>;
    }
  | {
      type: 'toggleActive';
      id: string;
    }
  | {
      type: 'remove';
      id: string;
    };

export function billsReducer(state: Bill[], action: BillsAction): Bill[] {
  switch (action.type) {
    case 'add':
      return [
        ...state,
        {
          ...action.bill,
          id: crypto.randomUUID(),
        },
      ];

    case 'update':
      return state.map((bill) => (bill.id === action.id ? { ...bill, ...action.changes } : bill));

    case 'toggleActive':
      return state.map((bill) =>
        bill.id === action.id ? { ...bill, active: !bill.active } : bill,
      );

    case 'remove':
      return state.filter((bill) => bill.id !== action.id);

    default:
      return state;
  }
}
