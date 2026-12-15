import { ArrowDownIcon, ArrowUpIcon, TrayIcon } from '@phosphor-icons/react';

const SKELETON_ROWS = [1, 2, 3, 4, 5, 6];

function cellClass(column) {
  if (column.isActions) return 'is-actions';
  if (column.isNumber) return 'is-number';
  if (column.isMain) return 'is-main';
  return '';
}

function SortButton({ column, sort, onSort }) {
  const isSorted = sort.key === column.key;

  let Arrow = ArrowUpIcon;
  if (isSorted && sort.isDown) {
    Arrow = ArrowDownIcon;
  }

  // The arrow shows on the column that is sorted now, and on pointing at the others
  let buttonLook = '';
  let arrowLook = 'opacity-0 group-hover:opacity-50 group-focus-visible:opacity-50';
  if (isSorted) {
    buttonLook = 'text-petrol';
    arrowLook = '';
  }
  if (column.isNumber) {
    buttonLook += ' flex-row-reverse';
  }

  return (
    <button
      type="button"
      onClick={() => onSort(column.key)}
      className={`group inline-flex min-h-8 cursor-pointer items-center gap-1 hover:text-petrol ${buttonLook}`}
    >
      {column.label}
      <Arrow aria-hidden="true" weight="bold" className={`size-3.5 ${arrowLook}`} />
    </button>
  );
}

// On a phone every row becomes a small record.
// columns: [{ key, label, render(row), isMain, isNumber, isActions, canSort, isBlank(row) }]
// sort: { key, isDown } with onSort(key). totals: { columnKey: value } for a last row.
// The roles repeat the tags because browsers drop them when CSS changes "display".
export default function DataTable({
  caption,
  columns,
  rows,
  rowKey = (row) => row.id,
  sort,
  onSort,
  totals,
}) {
  return (
    <div className="relative overflow-x-auto px-5 pb-1.5">
      <table role="table" className="ws-table is-stacked">
        <caption className="sr-only">{caption}</caption>
        <thead role="rowgroup">
          <tr role="row">
            {columns.map((column) => {
              let ariaSort;
              if (sort && sort.key === column.key) {
                ariaSort = 'ascending';
                if (sort.isDown) {
                  ariaSort = 'descending';
                }
              }

              let headerContent = (
                <span className={column.isActions ? 'sr-only' : undefined}>{column.label}</span>
              );
              if (column.canSort && onSort) {
                headerContent = <SortButton column={column} sort={sort} onSort={onSort} />;
              }

              return (
                <th
                  key={column.key}
                  role="columnheader"
                  scope="col"
                  aria-sort={ariaSort}
                  className={cellClass(column)}
                >
                  {headerContent}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map((row) => (
            <tr key={rowKey(row)} role="row">
              {columns.map((column) => (
                <td
                  key={column.key}
                  role="cell"
                  data-label={column.label}
                  className={`${cellClass(column)} ${column.isBlank?.(row) ? 'is-blank' : ''}`}
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {totals && (
          <tfoot role="rowgroup">
            <tr role="row">
              {columns.map((column) => (
                <td
                  key={column.key}
                  role="cell"
                  data-label={column.label}
                  className={cellClass(column)}
                >
                  {totals[column.key]}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

export function TableSkeleton({ label }) {
  return (
    <div role="status" className="px-5 pb-1.5">
      <span className="sr-only">{label}</span>
      {SKELETON_ROWS.map((row) => (
        <div
          key={row}
          className="flex h-14 items-center gap-6 border-b border-line last:border-b-0"
        >
          <div className="h-3 w-1/3 animate-pulse rounded bg-petrol-tint" />
          <div className="h-3 w-1/5 animate-pulse rounded bg-petrol-tint" />
          <div className="h-3 w-1/6 animate-pulse rounded bg-petrol-tint" />
        </div>
      ))}
    </div>
  );
}

export function TableEmpty({ message, action, Icon = TrayIcon }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-5 py-12 text-center">
      <span
        aria-hidden="true"
        className="flex size-11 items-center justify-center rounded-full bg-(--ws-fill) text-muted"
      >
        <Icon className="size-[22px]" />
      </span>
      <p className="max-w-sm text-(length:--ws-text) text-balance text-muted">{message}</p>
      {action}
    </div>
  );
}

export function TableError({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-1 flex-col items-center justify-center gap-3 px-5 py-12 text-center"
    >
      <p className="text-(length:--ws-text)">{message}</p>
      <button type="button" onClick={() => onRetry()} className="ws-button">
        Try again
      </button>
    </div>
  );
}

export function MainCell({ detail, children }) {
  return (
    <span className="block min-w-0">
      <span className="block font-medium text-petrol">{children}</span>
      {detail && (
        <span className="block text-(length:--ws-note) break-words text-muted">{detail}</span>
      )}
    </span>
  );
}
