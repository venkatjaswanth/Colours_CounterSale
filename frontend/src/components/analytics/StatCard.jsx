export default function StatCard({ label, value, subtext, icon: Icon, accent = 'primary' }) {
  const accentStyles = {
    primary: 'bg-surface-container-low border border-outline-variant text-primary',
    success: 'bg-success-container text-on-success-container',
    amber: 'bg-secondary-container text-on-secondary-container',
    slate: 'bg-surface-container-low border border-outline-variant text-primary',
    emerald: 'bg-success-container text-on-success-container',
    blue: 'bg-surface-container-low border border-outline-variant text-primary',
  };

  return (
    <article className="flex h-full items-start justify-between gap-3 rounded-lg border border-outline-variant bg-surface-container-lowest p-4">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
          {label}
        </span>
        <span className="truncate font-mono text-2xl font-bold text-on-surface tabular-nums sm:text-3xl">
          {value}
        </span>
        {subtext && (
          <span className="font-mono text-xs font-bold text-on-surface-variant tabular-nums">
            {subtext}
          </span>
        )}
      </div>
      {Icon && (
        <span
          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${
            accentStyles[accent] || accentStyles.primary
          }`}
        >
          <Icon className="h-5 w-5" />
        </span>
      )}
    </article>
  );
}
