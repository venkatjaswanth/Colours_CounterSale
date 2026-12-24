import { Calendar } from 'lucide-react';

const PRESETS = [
  { id: 'all', label: 'All Time' },
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: 'custom', label: 'Custom' },
];

export default function DateRangeFilter({ preset, onPresetChange, startDate, endDate, onDateChange }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex flex-wrap items-center gap-1 rounded-md border border-outline-variant bg-surface-container-lowest p-1">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onPresetChange(p.id)}
            className={`rounded px-3 py-1.5 text-xs font-semibold transition-all duration-150 ease-out ${
              preset === p.id
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {preset === 'custom' && (
        <div className="flex items-center gap-2 rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-1.5">
          <Calendar className="h-3.5 w-3.5 text-on-surface-variant" />
          <input
            type="date"
            value={startDate}
            onChange={(e) => onDateChange('start', e.target.value)}
            className="bg-transparent text-xs font-medium text-on-surface focus:outline-none"
          />
          <span className="text-xs text-on-surface-variant">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => onDateChange('end', e.target.value)}
            className="bg-transparent text-xs font-medium text-on-surface focus:outline-none"
          />
        </div>
      )}
    </div>
  );
}
