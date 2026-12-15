// views: [{ id, label, count }]. A count is left out while it is not known.
export default function ViewTabs({ label, views, current, onChoose }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="overflow-x-auto px-5 pt-4 [scrollbar-width:none]"
    >
      <div className="ws-segments">
        {views.map((view) => {
          const isChosen = view.id === current;
          return (
            <button
              key={view.id}
              type="button"
              aria-pressed={isChosen}
              onClick={() => onChoose(view.id)}
              className="-outline-offset-2!"
            >
              {view.label}
              {view.count !== undefined && (
                <span className="font-normal text-muted tabular-nums">{view.count}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
