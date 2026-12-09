import { useReducer } from 'react';
import type { Bill } from '../types';
import { billsReducer } from '../state/billsReducer';

const sampleBills: Bill[] = [
  {
    id: 'bill-1',
    name: 'Electricity',
    amount: 2500,
    day: 15,
    method: 'Cash',
    active: true,
    type: 'Pay',
    savePct: 0,
    paysOn: 'Pay',
  },
  {
    id: 'bill-2',
    name: 'Internet',
    amount: 1699,
    day: 20,
    method: 'Cash',
    active: true,
    type: 'Pay',
    savePct: 0,
    paysOn: 'Pay',
  },
];

export default function BillsPage() {
  const [bills, dispatch] = useReducer(billsReducer, sampleBills);

  const addBill = () => {
    dispatch({
      type: 'add',
      bill: {
        name: 'New bill',
        amount: 0,
        day: 1,
        method: 'Cash',
        active: true,
        type: 'Pay',
        savePct: 0,
        paysOn: 'Pay',
      },
    });
  };

  return (
    <main>
      <h2>Bills</h2>

      <button onClick={addBill}>Add bill</button>

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Amount</th>
            <th>Day</th>
            <th>Active</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {bills.map((bill) => (
            <tr key={bill.id}>
              <td>
                <input
                  value={bill.name}
                  onChange={(e) =>
                    dispatch({
                      type: 'update',
                      id: bill.id,
                      changes: { name: e.target.value },
                    })
                  }
                />
              </td>

              <td>
                <input
                  type="number"
                  value={bill.amount}
                  onChange={(e) =>
                    dispatch({
                      type: 'update',
                      id: bill.id,
                      changes: {
                        amount: Number(e.target.value),
                      },
                    })
                  }
                />
              </td>

              <td>
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={bill.day}
                  onChange={(e) =>
                    dispatch({
                      type: 'update',
                      id: bill.id,
                      changes: {
                        day: Number(e.target.value),
                      },
                    })
                  }
                />
              </td>

              <td>
                <input
                  type="checkbox"
                  checked={bill.active}
                  onChange={() =>
                    dispatch({
                      type: 'toggleActive',
                      id: bill.id,
                    })
                  }
                />
              </td>

              <td>
                <button
                  onClick={() =>
                    dispatch({
                      type: 'remove',
                      id: bill.id,
                    })
                  }
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
