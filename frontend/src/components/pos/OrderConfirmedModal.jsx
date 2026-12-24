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
        <div className="flex items-center justify-between rounded-lg border border-success/30 bg-success-container p-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-8 w-8 text-success" />
            <div>
              <p className="text-xs font-semibold text-on-success-container">Token Number</p>
              <p className="font-mono text-2xl font-bold text-on-success-container tabular-nums">
                #{formatToken(bill.tokenNumber)}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-mono text-xs font-semibold text-on-success-container">
              Bill No: {bill.billNumber}
            </p>
            <p className="font-mono text-xs text-on-success-container/80">
              {formatTime(bill.createdAt)}
            </p>
          </div>
        </div>

        {/* Itemized Summary */}
        <div className="rounded-md border border-outline-variant bg-surface-container-low p-3">
          <div className="mb-2 flex justify-between border-b border-outline-variant pb-1.5 text-xs font-semibold text-on-surface-variant">
            <span>Item</span>
            <span>Qty × Price = Total</span>
          </div>
          <div className="max-h-44 space-y-1.5 overflow-y-auto text-sm">
            {bill.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between">
                <span className="font-semibold text-on-surface">{item.itemNameSnapshot}</span>
                <span className="font-mono text-xs text-on-surface-variant tabular-nums">
                  {item.quantity} × {formatCurrency(item.unitPriceSnapshot)} ={' '}
                  <strong className="text-on-surface">{formatCurrency(item.lineTotal)}</strong>
                </span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-outline-variant pt-2.5">
            <span className="text-sm font-bold text-on-surface">Grand Total</span>
            <span className="font-mono text-lg font-bold text-primary tabular-nums">
              {formatCurrency(bill.totalAmount)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2 text-sm font-semibold text-on-surface transition-colors duration-150 hover:bg-surface-container-low"
          >
            New Order
          </button>
          <button
            type="button"
            onClick={onOpenPrint}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary shadow-sm transition-colors duration-150 hover:bg-primary-container"
          >
            <Printer className="h-4 w-4" />
            <span>Print Bill</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
