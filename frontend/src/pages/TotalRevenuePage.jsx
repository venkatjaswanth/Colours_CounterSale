import { useCallback, useEffect, useState } from 'react';
import { IndianRupee, Receipt, ShoppingBag, TrendingUp } from 'lucide-react';
import { fetchRevenueRequest } from '../api/analyticsApi';
import { formatCurrency } from '../utils/formatters';
import DateRangeFilter from '../components/common/DateRangeFilter';
import StatCard from '../components/analytics/StatCard';

export default function TotalRevenuePage() {
  const [preset, setPreset] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [report, setReport] = useState({
    totalRevenue: 0,
    totalBills: 0,
    totalUnits: 0,
    avgBillValue: 0,
    items: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRevenue = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchRevenueRequest({ preset, startDate, endDate });
      setReport({
        totalRevenue: data.summary?.totalRevenue ?? 0,
        totalBills: data.summary?.totalBills ?? 0,
        totalUnits: data.summary?.totalUnits ?? 0,
        avgBillValue: data.summary?.avgBillValue ?? 0,
        items: data.items || [],
      });
    } catch (err) {
      setError(err.message || 'Failed to load revenue report');
    } finally {
      setLoading(false);
    }
  }, [preset, startDate, endDate]);

  useEffect(() => {
    loadRevenue();
  }, [loadRevenue]);

  const handleDateChange = (bound, val) => {
    if (bound === 'start') setStartDate(val);
    else setEndDate(val);
  };

  const maxRevenue = report.items[0]?.revenue || 1;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-on-surface">Total Revenue</h1>
          <p className="text-sm font-medium text-on-surface-variant">
            Historical revenue calculated from immutable bill item price snapshots.
          </p>
        </div>

        <DateRangeFilter
          preset={preset}
          onPresetChange={setPreset}
          startDate={startDate}
          endDate={endDate}
          onDateChange={handleDateChange}
        />
      </div>

      {error && (
        <div className="rounded-md border border-error/30 bg-error-container px-4 py-3 text-xs font-semibold text-on-error-container">
          {error}
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Revenue"
          value={formatCurrency(report.totalRevenue)}
          icon={IndianRupee}
          accent="success"
        />
        <StatCard
          label="Total Bills"
          value={report.totalBills}
          icon={Receipt}
          accent="primary"
        />
        <StatCard
          label="Total Units Sold"
          value={report.totalUnits}
          icon={ShoppingBag}
          accent="primary"
        />
        <StatCard
          label="Average Bill Value"
          value={formatCurrency(report.avgBillValue)}
          icon={TrendingUp}
          accent="amber"
        />
      </div>

      {/* 2-Column Split: Revenue Share + Item-Wise Breakdown */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        {/* Left 5 Cols: Revenue Share by Item */}
        <section className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container-lowest p-4 lg:col-span-5">
          <h2 className="text-base font-bold text-on-surface">Revenue Share by Item</h2>
          {loading ? (
            <p className="py-10 text-center text-sm text-on-surface-variant">Loading chart...</p>
          ) : report.items.length === 0 ? (
            <p className="py-10 text-center text-sm text-on-surface-variant">
              No revenue data available.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {report.items.map((item) => {
                const widthPct = Math.round((item.revenue / maxRevenue) * 100);
                return (
                  <div key={`${item.menuItemId}-${item.name}`} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-on-surface">{item.name}</span>
                      <span className="font-mono text-xs font-bold text-on-surface tabular-nums">
                        {formatCurrency(item.revenue)}
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-surface-container-high">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right 7 Cols: Item-Wise Revenue Table */}
        <section className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest lg:col-span-7">
          <div className="border-b border-outline-variant bg-surface-container-low px-4 py-3">
            <h2 className="text-base font-bold text-on-surface">Item-Wise Revenue Breakdown</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-outline-variant">
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                    Food Item
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                    Status
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                    Units Sold
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                    Revenue
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                    Share
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-sm text-on-surface-variant">
                      Loading revenue breakdown...
                    </td>
                  </tr>
                ) : report.items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-sm text-on-surface-variant">
                      No revenue recorded for the selected date range.
                    </td>
                  </tr>
                ) : (
                  report.items.map((item) => {
                    const share =
                      report.totalRevenue > 0
                        ? ((item.revenue / report.totalRevenue) * 100).toFixed(1)
                        : '0.0';
                    return (
                      <tr
                        key={`${item.menuItemId}-${item.name}`}
                        className="hover:bg-surface-container-low/60"
                      >
                        <td className="px-4 py-3 text-sm font-semibold text-on-surface">
                          {item.name}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              item.isActive
                                ? 'bg-success-container text-on-success-container'
                                : 'bg-surface-container-high text-on-surface-variant'
                            }`}
                          >
                            {item.isActive ? 'Active' : 'Archived'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-sm font-bold text-on-surface tabular-nums">
                          {item.unitsSold}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-sm font-bold text-on-surface tabular-nums">
                          {formatCurrency(item.revenue)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs font-bold text-on-surface-variant tabular-nums">
                          {share}%
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              {!loading && report.items.length > 0 && (
                <tfoot>
                  <tr className="border-t border-outline-variant bg-surface-container-low">
                    <td colSpan={2} className="px-4 py-3 text-sm font-bold text-on-surface">
                      Total Revenue
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm font-bold text-on-surface tabular-nums">
                      {report.totalUnits}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm font-bold text-success tabular-nums">
                      {formatCurrency(report.totalRevenue)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-bold text-on-surface tabular-nums">
                      100%
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
