// The search box and the filters above a table. onClear is given when a filter is in use.
export default function Toolbar({ onClear, children }) {
  return (
    <div className="flex flex-wrap items-center gap-2 px-5 py-4">
      {children}
      {onClear && (
        <button
          type="button"
          onClick={onClear}
          data-tone="brand"
          className="ws-tone min-h-target cursor-pointer rounded-full px-3 text-(length:--ws-note) font-medium hover:bg-(--ws-fill)"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

// options: [{ value, label }]. The first option says what it filters ("All branches").
export function FilterSelect({ label, options, value, onChange }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={`min-h-target min-w-[calc(50%-4px)] flex-1 cursor-pointer rounded-control pl-3 text-(length:--ws-text) text-ink sm:max-w-52 sm:min-w-0 sm:flex-none ${
        value
          ? 'bg-(--ws-fill-strong) font-medium text-petrol'
          : 'bg-(--ws-fill) hover:bg-(--ws-fill-strong)'
      }`}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
