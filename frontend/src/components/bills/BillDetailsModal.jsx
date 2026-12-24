import { Printer } from 'lucide-react';
import Modal from '../common/Modal';
import { formatCurrency, formatDate, formatTime, formatToken } from '../../utils/formatters';

export default function BillDetailsModal({ isOpen, onClose, bill, onPrint }) {
  if (!bill) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Bill #${bill.billNumber}`}
      subtitle={`Token #${formatToken(bill.tokenNumber)} • ${formatDate(bill.createdAt)} at ${formatTime(bill.createdAt)}`}
      maxWidth="max-w-lg"
    >
      <div className="space-y-4">
        <div className="overflow-hidden rounded-lg border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-3 py-2">Item</th>
                <th className="px-3 py-2 text-center">Qty</th>
                <th className="px-3 py-2 text-right">Price</th>
                <th className="px-3 py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {bill.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-3 py-2 font-medium text-slate-900">{item.itemNameSnapshot}</td>
                  <td className="px-3 py-2 text-center font-mono tabular-nums">{item.quantity}</td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums">
                    {formatCurrency(item.unitPriceSnapshot)}
                  </td>
                  <td className="px-3 py-2 text-right font-mono font-semibold tabular-nums">
                    {formatCurrency(item.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
          <span className="text-sm font-semibold text-slate-700">
            Grand Total ({bill.totalQuantity} items)
          </span>
          <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
            {formatCurrency(bill.totalAmount)}
          </span>
        </div>

        <div className="flex justify-end gap-2 border-t border-outline-variant pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-outline-variant px-4 py-2 text-sm font-semibold text-on-surface transition-colors duration-150 hover:bg-surface-container-low"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => onPrint(bill)}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary transition-colors duration-150 hover:bg-primary-container"
          >
            <Printer className="h-4 w-4" />
            <span>Reprint Receipt</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
