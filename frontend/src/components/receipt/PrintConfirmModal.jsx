import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Printer } from 'lucide-react';
import Modal from '../common/Modal';
import ThermalReceipt from './ThermalReceipt';
import { PAPER_WIDTHS } from '../../config/constants';
import { printReceipt } from '../../services/printService';

export default function PrintConfirmModal({ isOpen, onClose, bill, isReprint = false }) {
  const [paperWidth, setPaperWidth] = useState('58mm');

  if (!isOpen || !bill) return null;

  const handleConfirmPrint = () => {
    printReceipt();
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={isReprint ? 'Reprint Receipt Confirmation' : 'Print Receipt Confirmation'}
        subtitle="Select thermal paper width and verify receipt layout before printing."
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          {/* Paper Width Selector */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Thermal Paper Width
            </label>
            <div className="grid grid-cols-2 gap-2">
              {PAPER_WIDTHS.map((pw) => (
                <button
                  key={pw.id}
                  type="button"
                  onClick={() => setPaperWidth(pw.id)}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    paperWidth === pw.id
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {pw.label}
                </button>
              ))}
            </div>
          </div>

          {/* Receipt Preview inside Modal */}
          <div className="max-h-[360px] overflow-y-auto rounded-lg bg-slate-100 p-4">
            <ThermalReceipt bill={bill} paperWidth={paperWidth} />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmPrint}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              <Printer className="h-4 w-4" />
              <span>Confirm & Print</span>
            </button>
          </div>
        </div>
      </Modal>

      {/* Portal-mounted print target outside #root for clean thermal printing */}
      {createPortal(
        <ThermalReceipt
          id="printable-receipt"
          bill={bill}
          paperWidth={paperWidth}
          className="hidden"
        />,
        document.body
      )}
    </>
  );
}
