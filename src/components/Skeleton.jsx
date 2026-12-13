// Loading placeholders that match the shape of the content they stand in for.

export function SkeletonBlock({ height = 16, width = '100%', radius }) {
  return <span className="skeleton" style={{ height, width, borderRadius: radius }} aria-hidden="true" />;
}

export function SkeletonList({ rows = 4, label = 'Loading' }) {
  return (
    <div className="skeleton-list" role="status" aria-live="polite" aria-label={label}>
      {Array.from({ length: rows }, (_, i) => (
        <div className="skeleton-row" key={i}>
          <SkeletonBlock height={44} width={44} radius="12px" />
          <div className="skeleton-lines">
            <SkeletonBlock height={14} width="55%" />
            <SkeletonBlock height={11} width="35%" />
          </div>
          <SkeletonBlock height={24} width={78} radius="999px" />
        </div>
      ))}
      <span className="sr-only">{label}…</span>
    </div>
  );
}

export function SkeletonPage({ label = 'Loading' }) {
  return (
    <div className="dash" role="status" aria-live="polite" aria-label={label}>
      <div className="skeleton-hero">
        <SkeletonBlock height={14} width={140} />
        <SkeletonBlock height={38} width="min(420px, 80%)" />
        <SkeletonBlock height={14} width="min(520px, 90%)" />
      </div>
      <div className="skeleton-stats">
        {[0, 1, 2, 3].map((n) => <SkeletonBlock key={n} height={92} radius="16px" />)}
      </div>
      <SkeletonList rows={4} label={label} />
    </div>
  );
}
