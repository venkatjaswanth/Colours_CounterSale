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
                  className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors duration-150 ${
                    paperWidth === pw.id
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  {pw.label}
                </button>
              ))}
            </div>
          </div>

          {/* Receipt Preview inside Modal */}
          <div className="max-h-[360px] overflow-y-auto rounded-md bg-surface-container p-4">
            <ThermalReceipt bill={bill} paperWidth={paperWidth} />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 border-t border-outline-variant pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-outline-variant px-4 py-2 text-sm font-semibold text-on-surface transition-colors duration-150 hover:bg-surface-container-low"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmPrint}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary shadow-sm transition-colors duration-150 hover:bg-primary-container"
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
