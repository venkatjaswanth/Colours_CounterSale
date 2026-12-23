import { STALL_NAME, STALL_SUBTITLE } from '../../config/constants';
import { formatDate, formatTime, formatToken } from '../../utils/formatters';

export default function ThermalReceipt({ bill, paperWidth = '58mm', id, className = '' }) {
  if (!bill) return null;

  const isCompact = paperWidth === '58mm';

  return (
    <div
      id={id}
      className={`mx-auto border border-slate-200 bg-white font-mono text-black shadow-sm ${
        isCompact ? 'receipt-58mm w-[58mm] p-3 text-[11px]' : 'receipt-80mm w-[80mm] p-4 text-xs'
      } ${className}`}
    >
      {/* Header */}
      <div className="border-b border-dashed border-slate-800 pb-2 text-center">
        <p className="text-sm font-bold tracking-wide">{STALL_NAME}</p>
        <p className="text-[10px] uppercase tracking-wider text-slate-700">{STALL_SUBTITLE}</p>
      </div>

      {/* Meta */}
      <div className="space-y-0.5 border-b border-dashed border-slate-800 py-2">
        <div className="flex justify-between font-bold">
          <span>Token No:</span>
          <span>{formatToken(bill.tokenNumber)}</span>
        </div>
        <div className="flex justify-between">
          <span>Bill No:</span>
          <span>{bill.billNumber}</span>
        </div>
        <div className="flex justify-between">
          <span>Date:</span>
          <span>{formatDate(bill.createdAt)}</span>
        </div>
        <div className="flex justify-between">
          <span>Time:</span>
          <span>{formatTime(bill.createdAt)}</span>
        </div>
      </div>

      {/* Column Headers */}
      <div className="flex justify-between border-b border-dashed border-slate-800 py-1.5 font-bold">
        <span className="flex-1">ITEM</span>
        <span className="w-10 text-center">QTY</span>
        <span className="w-16 text-right">PRICE</span>
      </div>

      {/* Line Items */}
      <div className="space-y-1.5 border-b border-dashed border-slate-800 py-2">
        {bill.items.map((item) => (
          <div key={item.id}>
            <div className="flex items-start justify-between gap-1">
              <span className="flex-1 break-words font-medium">{item.itemNameSnapshot}</span>
              <span className="w-10 text-center tabular-nums">{item.quantity}</span>
              <span className="w-16 text-right tabular-nums">{item.lineTotal}</span>
            </div>
            <div className="text-[10px] text-slate-600">
              @{item.unitPriceSnapshot} x {item.quantity}
            </div>
          </div>
        ))}
      </div>

      {/* Grand Total */}
      <div className="flex justify-between border-b border-dashed border-slate-800 py-2 text-sm font-bold">
        <span>GRAND TOTAL</span>
        <span className="tabular-nums">₹{bill.totalAmount}</span>
      </div>

      {/* Footer */}
      <div className="pt-3 text-center text-[11px] leading-relaxed">
        <p className="font-bold">THANK YOU!</p>
        <p>VISIT AGAIN</p>
      </div>
    </div>
  );
}
