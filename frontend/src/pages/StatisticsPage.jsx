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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Statistics — Item-Wise Sales</h1>
          <p className="text-xs text-slate-500">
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
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Confirmed Bills"
          value={stats.totalBills}
          icon={Receipt}
          accent="slate"
        />
        <StatCard
          label="Total Items Sold"
          value={stats.totalItemsSold}
          icon={ShoppingBag}
          accent="blue"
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
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-900">Item-Wise Sales Statistics</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Food Item</th>
                <th className="px-5 py-3">Menu Status</th>
                <th className="px-5 py-3">Volume Share</th>
                <th className="px-5 py-3 text-right">Quantity Sold</th>
                <th className="px-5 py-3 text-right">Sales Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-400">
                    Loading statistics...
                  </td>
                </tr>
              ) : stats.items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-500">
                    No sales recorded for the selected date range.
                  </td>
                </tr>
              ) : (
                stats.items.map((item) => (
                  <tr key={`${item.menuItemId}-${item.name}`} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-semibold text-slate-900">{item.name}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          item.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.isActive ? 'Active' : 'Archived'}
                      </span>
                    </td>
                    <td className="w-48 px-5 py-3">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-600"
                          style={{ width: `${Math.round((item.quantitySold / maxQty) * 100)}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-bold text-slate-900 tabular-nums">
                      {item.quantitySold}
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-semibold text-slate-700 tabular-nums">
                      {formatCurrency(item.salesAmount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
