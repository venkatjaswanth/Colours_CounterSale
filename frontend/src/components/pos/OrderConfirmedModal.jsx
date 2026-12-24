import { CheckCircle2, Printer } from 'lucide-react';
import Modal from '../common/Modal';
import { formatCurrency, formatToken, formatTime } from '../../utils/formatters';

export default function OrderConfirmedModal({ isOpen, onClose, bill, onOpenPrint }) {
  if (!bill) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Order Confirmed"
      subtitle="Transaction saved successfully"
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        {/* Token Banner */}
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            <div>
              <p className="text-xs font-medium text-emerald-800">Token Number</p>
              <p className="font-mono text-2xl font-bold text-emerald-900 tabular-nums">
                #{formatToken(bill.tokenNumber)}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-emerald-700">Bill No: {bill.billNumber}</p>
            <p className="text-xs text-emerald-700">{formatTime(bill.createdAt)}</p>
          </div>
        </div>

        {/* Itemized Summary */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="mb-2 flex justify-between border-b border-slate-200 pb-1.5 text-xs font-semibold text-slate-500">
            <span>Item</span>
            <span>Qty × Price = Total</span>
          </div>
          <div className="max-h-44 space-y-1.5 overflow-y-auto text-sm">
            {bill.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between">
                <span className="font-medium text-slate-800">{item.itemNameSnapshot}</span>
                <span className="font-mono text-xs text-slate-600 tabular-nums">
                  {item.quantity} × {formatCurrency(item.unitPriceSnapshot)} ={' '}
                  <strong className="text-slate-900">{formatCurrency(item.lineTotal)}</strong>
                </span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-2.5">
            <span className="text-sm font-semibold text-slate-700">Grand Total</span>
            <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
              {formatCurrency(bill.totalAmount)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            New Order
          </button>
          <button
            type="button"
            onClick={onOpenPrint}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            <Printer className="h-4 w-4" />
            <span>Print Bill</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
