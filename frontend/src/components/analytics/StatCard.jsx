export default function StatCard({ label, value, subtext, icon: Icon, accent = 'slate' }) {
  const accentStyles = {
    slate: 'bg-surface-container-low border border-outline-variant text-primary',
    emerald: 'bg-success-container text-on-success-container',
    amber: 'bg-secondary-container text-on-secondary-container',
    blue: 'bg-surface-container-low border border-outline-variant text-primary',
  };

  const valueColor = accent === 'emerald' ? 'text-primary' : 'text-on-surface';

  return (
    <article className="flex h-full items-start justify-between gap-3 rounded-lg border border-outline-variant bg-surface-container-lowest p-4">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
          {label}
        </span>
        <span className={`font-mono text-3xl font-bold leading-tight tabular-nums ${valueColor}`}>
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
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${accentStyles[accent]}`}
        >
          <Icon className="h-5 w-5" />
        </span>
      )}
    </article>
  );
}
