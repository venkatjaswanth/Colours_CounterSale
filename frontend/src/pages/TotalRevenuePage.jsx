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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Total Revenue</h1>
          <p className="text-xs text-slate-500">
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
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Revenue"
          value={formatCurrency(report.totalRevenue)}
          icon={IndianRupee}
          accent="emerald"
        />
        <StatCard
          label="Total Bills"
          value={report.totalBills}
          icon={Receipt}
          accent="slate"
        />
        <StatCard
          label="Total Units Sold"
          value={report.totalUnits}
          icon={ShoppingBag}
          accent="blue"
        />
        <StatCard
          label="Average Bill Value"
          value={formatCurrency(report.avgBillValue)}
          icon={TrendingUp}
          accent="amber"
        />
      </div>

      {/* Visual Revenue Breakdown Chart + Table */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Visual Bar Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <h2 className="mb-4 text-sm font-bold text-slate-900">Revenue Share by Item</h2>
          {loading ? (
            <p className="py-10 text-center text-sm text-slate-400">Loading chart...</p>
          ) : report.items.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">No revenue data available.</p>
          ) : (
            <div className="space-y-3.5">
              {report.items.map((item) => {
                const widthPct = Math.round((item.revenue / maxRevenue) * 100);
                return (
                  <div key={`${item.menuItemId}-${item.name}`}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800">{item.name}</span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(item.revenue)}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Item-Wise Revenue Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-7">
          <div className="border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-bold text-slate-900">Item-Wise Revenue Breakdown</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Food Item</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Units Sold</th>
                  <th className="px-5 py-3 text-right">Revenue</th>
                  <th className="px-5 py-3 text-right">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-400">
                      Loading revenue breakdown...
                    </td>
                  </tr>
                ) : report.items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-500">
                      No revenue recorded for the selected date range.
                    </td>
                  </tr>
                ) : (
                  <>
                    {report.items.map((item) => {
                      const share =
                        report.totalRevenue > 0
                          ? ((item.revenue / report.totalRevenue) * 100).toFixed(1)
                          : '0.0';
                      return (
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
                          <td className="px-5 py-3 text-right font-mono tabular-nums">
                            {item.unitsSold}
                          </td>
                          <td className="px-5 py-3 text-right font-mono font-bold text-slate-900 tabular-nums">
                            {formatCurrency(item.revenue)}
                          </td>
                          <td className="px-5 py-3 text-right font-mono text-xs text-slate-500 tabular-nums">
                            {share}%
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="bg-slate-50 font-bold">
                      <td colSpan={2} className="px-5 py-3 text-slate-900">
                        Total Revenue
                      </td>
                      <td className="px-5 py-3 text-right font-mono tabular-nums">
                        {report.totalUnits}
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-emerald-700 tabular-nums">
                        {formatCurrency(report.totalRevenue)}
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-xs tabular-nums">100%</td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
