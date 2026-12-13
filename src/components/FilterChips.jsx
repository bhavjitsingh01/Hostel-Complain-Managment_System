// Row of filter buttons with live counts. options: [{ value, label }]
export default function FilterChips({ options, value, onChange, counts, label = 'Filters' }) {
  return (
    <div className="filter-row" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className={`filter${value === o.value ? ' active' : ''}`}
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
          {counts && <span>{counts[o.value] ?? 0}</span>}
        </button>
      ))}
    </div>
  );
}
