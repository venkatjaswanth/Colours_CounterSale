import { useCallback, useEffect, useState } from 'react';
import { Receipt, ShoppingBag, Trophy } from 'lucide-react';
import { fetchStatisticsRequest } from '../api/analyticsApi';
import { formatCurrency } from '../utils/formatters';
import DateRangeFilter from '../components/common/DateRangeFilter';
import StatCard from '../components/analytics/StatCard';

export default function StatisticsPage() {
  const [preset, setPreset] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [stats, setStats] = useState({
    totalBills: 0,
    totalItemsSold: 0,
    bestSeller: null,
    items: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchStatisticsRequest({ preset, startDate, endDate });
      setStats({
        totalBills: data.summary?.totalBills ?? 0,
        totalItemsSold: data.summary?.totalItemsSold ?? 0,
        bestSeller: data.summary?.bestSeller ?? null,
        items: data.items || [],
      });
    } catch (err) {
      setError(err.message || 'Failed to load statistics');
    } finally {
      setLoading(false);
    }
  }, [preset, startDate, endDate]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleDateChange = (bound, val) => {
    if (bound === 'start') setStartDate(val);
    else setEndDate(val);
  };

  const maxQty = stats.bestSeller?.quantitySold || 1;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-on-surface">
            Statistics — Item-Wise Sales
          </h1>
          <p className="text-sm font-medium text-on-surface-variant">
            Calculated from confirmed bills only. Archived items remain visible in historical reports.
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

      {/* 3 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard
          label="Total Confirmed Bills"
          value={stats.totalBills}
          icon={Receipt}
          accent="primary"
        />
        <StatCard
          label="Total Items Sold"
          value={stats.totalItemsSold}
          icon={ShoppingBag}
          accent="primary"
        />
        <StatCard
          label="Best-Selling Item"
          value={stats.bestSeller ? stats.bestSeller.name : '—'}
          subtext={
            stats.bestSeller ? `${stats.bestSeller.quantitySold} units sold` : 'No sales in range'
          }
          icon={Trophy}
          accent="amber"
        />
      </div>

      {/* Item-Wise Sales Table */}
      <section className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest">
        <div className="border-b border-outline-variant bg-surface-container-low px-4 py-3">
          <h2 className="text-base font-bold text-on-surface">Item-Wise Sales Statistics</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-outline-variant">
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Food Item
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Menu Status
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Volume Share
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Quantity Sold
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Sales Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-on-surface-variant">
                    Loading statistics...
                  </td>
                </tr>
              ) : stats.items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-on-surface-variant">
                    No sales recorded for the selected date range.
                  </td>
                </tr>
              ) : (
                stats.items.map((item) => (
                  <tr
                    key={`${item.menuItemId}-${item.name}`}
                    className="hover:bg-surface-container-low/60"
                  >
                    <td className="px-4 py-3.5 text-sm font-semibold text-on-surface">
                      {item.name}
                    </td>
                    <td className="px-4 py-3.5">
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
                    <td className="w-64 px-4 py-3.5">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-container-high">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${Math.round((item.quantitySold / maxQty) * 100)}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-sm font-bold text-on-surface tabular-nums">
                      {item.quantitySold}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-sm font-bold text-on-surface tabular-nums">
                      {formatCurrency(item.salesAmount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
