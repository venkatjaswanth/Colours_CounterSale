export default function StatCard({ label, value, subtext, icon: Icon, accent = 'primary' }) {
  const accentStyles = {
    primary: 'bg-surface-container-low border border-outline-variant text-primary',
    emerald: 'bg-success-container text-on-success-container',
    amber: 'bg-secondary-container text-on-secondary-container',
    slate: 'bg-surface-container-low border border-outline-variant text-primary',
    blue: 'bg-surface-container-low border border-outline-variant text-primary',
  };

  return (
    <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-5 transition-all duration-150 ease-out hover:border-primary/40 hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
            {label}
          </p>
          <p className="mt-2 truncate font-mono text-2xl font-bold text-on-surface tabular-nums">
            {value}
          </p>
          {subtext && (
            <p className="mt-1 font-mono text-xs text-on-surface-variant tabular-nums">
              {subtext}
            </p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${
              accentStyles[accent] || accentStyles.primary
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
