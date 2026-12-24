import { useCallback, useEffect, useState } from 'react';
import { Search, Printer, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchBillsRequest } from '../api/billsApi';
import { formatCurrency, formatDate, formatTime, formatToken } from '../utils/formatters';
import DateRangeFilter from '../components/common/DateRangeFilter';
import BillDetailsModal from '../components/bills/BillDetailsModal';
import PrintConfirmModal from '../components/receipt/PrintConfirmModal';

const PAGE_SIZE = 10;

export default function BillsPage() {
  const [bills, setBills] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [preset, setPreset] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedBill, setSelectedBill] = useState(null);
  const [printBill, setPrintBill] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const loadBills = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchBillsRequest({
        page: currentPage,
        limit: PAGE_SIZE,
        search: debouncedSearch,
        preset,
        startDate,
        endDate,
      });
      setBills(data.bills || []);
      setPagination(
        data.pagination || { page: currentPage, limit: PAGE_SIZE, total: 0, totalPages: 1 }
      );
    } catch (err) {
      setError(err.message || 'Failed to load bills');
    } finally {
      setLoading(false);
    }
  }, [currentPage, debouncedSearch, preset, startDate, endDate]);

  useEffect(() => {
    loadBills();
  }, [loadBills]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, preset, startDate, endDate]);

  const handleDateChange = (bound, val) => {
    if (bound === 'start') setStartDate(val);
    else setEndDate(val);
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-on-surface">
          Bills — Transaction History
        </h1>
        <p className="text-sm font-medium text-on-surface-variant">
          All confirmed counter transactions, sorted latest first.
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-error/30 bg-error-container px-4 py-2.5 text-xs font-semibold text-on-error-container">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="relative w-full max-w-xs">
          <span className="sr-only">Search bill or token number</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search bill # or token #..."
            className="w-full rounded-md border border-outline-variant bg-surface-container-lowest py-2 pl-9 pr-3 text-sm font-medium text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </label>

        <DateRangeFilter
          preset={preset}
          onPresetChange={setPreset}
          startDate={startDate}
          endDate={endDate}
          onDateChange={handleDateChange}
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-low">
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Bill No
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Token No
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Date
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Time
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Items Purchased
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Qty
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Grand Total
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-sm text-on-surface-variant">
                    Loading transaction history...
                  </td>
                </tr>
              ) : bills.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-sm text-on-surface-variant">
                    No confirmed bills found for the selected filter.
                  </td>
                </tr>
              ) : (
                bills.map((bill) => (
                  <tr key={bill.id} className="hover:bg-surface-container-low/60">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-on-surface">
                      #{bill.billNumber}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full bg-secondary-container px-2.5 py-0.5 font-mono text-xs font-bold text-on-secondary-container">
                        #{formatToken(bill.tokenNumber)}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-on-surface-variant tabular-nums">
                      {formatDate(bill.createdAt)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-on-surface-variant tabular-nums">
                      {formatTime(bill.createdAt)}
                    </td>
                    <td className="max-w-xs px-4 py-3 text-sm font-medium text-on-surface">
                      {bill.items
                        .map((i) => `${i.itemNameSnapshot} (${i.quantity})`)
                        .join(', ')}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-bold text-on-surface tabular-nums">
                      {bill.totalQuantity}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm font-bold text-on-surface tabular-nums">
                      {formatCurrency(bill.totalAmount)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedBill(bill)}
                          className="inline-flex items-center gap-1 rounded-md border border-outline-variant bg-surface-container-lowest px-2.5 py-1 text-xs font-semibold text-on-surface hover:bg-surface-container-low"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPrintBill(bill)}
                          className="inline-flex items-center gap-1 rounded-md bg-success-container px-2.5 py-1 text-xs font-semibold text-on-success-container hover:bg-success-container/80"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          <span>Reprint</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Server-side Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant bg-surface-container-low px-4 py-3 text-xs text-on-surface-variant">
          <span>
            Showing{' '}
            <strong className="text-on-surface">
              {pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1}
            </strong>
            –
            <strong className="text-on-surface">
              {Math.min(pagination.page * pagination.limit, pagination.total)}
            </strong>{' '}
            of <strong className="text-on-surface">{pagination.total}</strong> bills
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={pagination.page <= 1}
              className="inline-flex items-center gap-1 rounded-md border border-outline-variant bg-surface-container px-3 py-1 text-xs font-semibold text-on-surface hover:bg-surface-container-lowest disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>
            <span className="px-2 font-mono text-xs font-bold text-on-surface">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(pagination.totalPages, p + 1))}
              disabled={pagination.page >= pagination.totalPages}
              className="inline-flex items-center gap-1 rounded-md border border-outline-variant bg-surface-container px-3 py-1 text-xs font-semibold text-on-surface hover:bg-surface-container-lowest disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <BillDetailsModal
        isOpen={Boolean(selectedBill)}
        onClose={() => setSelectedBill(null)}
        bill={selectedBill}
        onPrint={(b) => {
          setSelectedBill(null);
          setPrintBill(b);
        }}
      />

      <PrintConfirmModal
        isOpen={Boolean(printBill)}
        onClose={() => setPrintBill(null)}
        bill={printBill}
        isReprint
      />
    </div>
  );
}
